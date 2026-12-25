package com.vichu.personal_finance.config;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.vichu.personal_finance.entity.User;
import com.vichu.personal_finance.repository.UserRepository;
import com.vichu.personal_finance.service.JwtService;

import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final Logger logger =
        LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getServletPath();
        return path.equals("/actuator/health")
            || path.equals("/api/auth/login")
            || path.equals("/api/auth/register");
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = authHeader.substring(7);

        try {
            if (SecurityContextHolder.getContext().getAuthentication() == null) {

                Claims claims = jwtService.extractAllClaims(token);

                String username = claims.getSubject();
                String role = claims.get("role", String.class);

                if (username == null || username.isBlank()
                    || role == null || role.isBlank()) {

                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid token claims"
                    );
                    return;
                }

                // Verify token version for session invalidation after password change
                Optional<User> userOpt = userRepository.findByUsername(username);
                if (userOpt.isEmpty()) {
                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Invalid or expired token"
                    );
                    return;
                }

                Number tvClaim = claims.get("tv", Number.class);
                long tokenVersion = tvClaim != null ? tvClaim.longValue() : 0L;
                long currentVersion = userOpt.get().getTokenVersion() != null
                    ? userOpt.get().getTokenVersion()
                    : 0L;

                if (tokenVersion != currentVersion) {
                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Session invalidated. Please sign in again."
                    );
                    return;
                }

                String authority = role.startsWith("ROLE_")
                    ? role
                    : "ROLE_" + role;

                UsernamePasswordAuthenticationToken authentication =
                    new UsernamePasswordAuthenticationToken(
                        username,
                        null,
                        List.of(new SimpleGrantedAuthority(authority))
                    );

                SecurityContextHolder.getContext()
                    .setAuthentication(authentication);
            }

        } catch (Exception e) {
            logger.warn(
                "JWT validation failed for path {}: {}",
                request.getRequestURI(),
                e.getClass().getSimpleName()
            );

            response.sendError(
                HttpServletResponse.SC_UNAUTHORIZED,
                "Invalid or expired token"
            );
            return;
        }

        filterChain.doFilter(request, response);
    }
}
