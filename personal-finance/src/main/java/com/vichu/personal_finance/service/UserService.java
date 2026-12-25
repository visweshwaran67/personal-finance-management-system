package com.vichu.personal_finance.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.vichu.personal_finance.dto.RegisterRequest;
import com.vichu.personal_finance.dto.UserResponse;
import com.vichu.personal_finance.dto.UsernameUpdateResponse;
import com.vichu.personal_finance.entity.User;
import com.vichu.personal_finance.exception.InvalidCredentialsException;
import com.vichu.personal_finance.exception.ResourceNotFoundException;
import com.vichu.personal_finance.exception.UserAlreadyExistsException;
import com.vichu.personal_finance.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public User registerUser(RegisterRequest request) {
        String normalizedUsername = request.getUsername().trim();
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsernameIgnoreCase(normalizedUsername)) {
            throw new UserAlreadyExistsException("Username already exists");
        }
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new UserAlreadyExistsException("Email is already registered");
        }

        User user = new User();
        user.setUsername(normalizedUsername);
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        return userRepository.save(user);
    }

    public User loginUser(String identifier, String password) {
        if (identifier == null || identifier.isBlank() || password == null || password.isBlank()) {
            throw new InvalidCredentialsException("Invalid username or password");
        }

        String trimmed = identifier.trim();
        User user = userRepository.findByEmailIgnoreCase(trimmed)
                .or(() -> userRepository.findByUsername(trimmed))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid username or password"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new InvalidCredentialsException("Invalid username or password");
        }

        return user;
    }

    public UserResponse getProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return toUserResponse(user);
    }

    @Transactional
    public UsernameUpdateResponse updateUsername(String currentUsername, String requestedUsername) {
        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));

        String trimmedNewUsername = requestedUsername.trim();

        Optional<User> existingUser = userRepository.findByUsernameIgnoreCase(trimmedNewUsername);
        if (existingUser.isPresent() && !existingUser.get().getId().equals(currentUser.getId())) {
            throw new UserAlreadyExistsException("Username is already taken. Please choose another.");
        }

        currentUser.setUsername(trimmedNewUsername);
        User savedUser = userRepository.save(currentUser);

        String refreshedToken = jwtService.generateToken(
                savedUser.getUsername(),
                savedUser.getRole(),
                savedUser.getEmail()
        );

        UsernameUpdateResponse response = new UsernameUpdateResponse();
        response.setId(savedUser.getId());
        response.setUsername(savedUser.getUsername());
        response.setEmail(savedUser.getEmail());
        response.setRole(savedUser.getRole());
        response.setCreatedAt(savedUser.getCreatedAt());
        response.setToken(refreshedToken);
        return response;
    }

    public UserResponse toUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setRole(user.getRole());
        response.setCreatedAt(user.getCreatedAt());
        return response;
    }
}
