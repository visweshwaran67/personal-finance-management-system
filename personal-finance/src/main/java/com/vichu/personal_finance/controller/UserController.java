package com.vichu.personal_finance.controller;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vichu.personal_finance.dto.LoginRequest;
import com.vichu.personal_finance.dto.LoginResponse;
import com.vichu.personal_finance.dto.RegisterRequest;
import com.vichu.personal_finance.dto.UserResponse;
import com.vichu.personal_finance.entity.User;
import com.vichu.personal_finance.service.JwtService;
import com.vichu.personal_finance.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    private final UserService userService;
    private final JwtService jwtService;

    public UserController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public UserResponse registerUser(@Valid @RequestBody RegisterRequest registerRequest) {
        User savedUser = userService.registerUser(registerRequest);
        return userService.toUserResponse(savedUser);
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest loginRequest) {
        User user = userService.loginUser(loginRequest.getUsername(), loginRequest.getPassword());
        String token = jwtService.generateToken(
                user.getUsername(),
                user.getRole(),
                user.getEmail(),
                user.getTokenVersion()
        );
        return new LoginResponse(token);
    }

    @GetMapping("/me")
    public UserResponse getCurrentUserProfile() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getProfileByUsername(username);
    }
}
