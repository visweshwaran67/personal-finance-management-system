package com.vichu.personal_finance.controller;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vichu.personal_finance.dto.UpdateUsernameRequest;
import com.vichu.personal_finance.dto.UserResponse;
import com.vichu.personal_finance.dto.UsernameUpdateResponse;
import com.vichu.personal_finance.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserProfileController {

    private final UserService userService;

    public UserProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public UserResponse getProfile() {
        String authenticatedUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.getProfileByUsername(authenticatedUsername);
    }

    @PutMapping("/profile/username")
    public UsernameUpdateResponse updateUsername(@Valid @RequestBody UpdateUsernameRequest request) {
        String authenticatedUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        return userService.updateUsername(authenticatedUsername, request.getUsername());
    }
}
