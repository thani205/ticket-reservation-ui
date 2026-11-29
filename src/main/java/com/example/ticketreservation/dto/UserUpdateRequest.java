package com.example.ticketreservation.dto;

import com.example.ticketreservation.model.Role;
import jakarta.validation.constraints.Size;

public record UserUpdateRequest(
    @Size(max = 100) String fullName,
    Role role,
    @Size(min = 8, message = "Password must contain at least 8 characters") String password
) {}
