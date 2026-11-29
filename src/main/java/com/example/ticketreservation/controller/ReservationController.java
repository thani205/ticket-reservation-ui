package com.example.ticketreservation.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ticketreservation.dto.ReservationRequest;
import com.example.ticketreservation.dto.ReservationResponse;
import com.example.ticketreservation.dto.ReservationUpdateRequest;
import com.example.ticketreservation.service.ReservationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/reservations")
public class ReservationController {
    private final ReservationService service;
    public ReservationController(ReservationService service) { this.service = service; }
    @PostMapping @PreAuthorize("hasRole('CUSTOMER')")
    public ReservationResponse book(@Valid @RequestBody ReservationRequest request, Authentication auth) { return service.book(request, auth.getName()); }
    @GetMapping("/my") @PreAuthorize("hasRole('CUSTOMER')")
    public List<ReservationResponse> mine(Authentication auth) { return service.mine(auth.getName()); }
    @GetMapping @PreAuthorize("hasAnyRole('ADMIN','ORGANIZER')")
    public List<ReservationResponse> all(Authentication auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return admin ? service.all() : service.forOrganizer(auth.getName());
    }
    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER')")
    public ReservationResponse update(@PathVariable String id, @Valid @RequestBody ReservationUpdateRequest request, Authentication auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return service.update(id, request.seats(), auth.getName(), admin);
    }
    @DeleteMapping("/{id}") @PreAuthorize("hasAnyRole('ADMIN','CUSTOMER')")
    public void cancel(@PathVariable String id, Authentication auth) {
        boolean admin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        service.cancel(id, auth.getName(), admin);
    }
}
