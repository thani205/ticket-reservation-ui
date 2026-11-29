package com.example.ticketreservation.config;

import java.time.LocalDateTime;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.ticketreservation.model.AppUser;
import com.example.ticketreservation.model.Event;
import com.example.ticketreservation.model.Role;
import com.example.ticketreservation.repository.EventRepository;
import com.example.ticketreservation.repository.UserRepository;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner seed(
            UserRepository users,
            EventRepository events,
            PasswordEncoder encoder) {

        return args -> {

            // Create Admin if not exists
            if (!users.existsByUsername("admin")) {
                users.save(AppUser.builder()
                        .username("admin")
                        .password(encoder.encode("Admin12345"))
                        .fullName("System Admin")
                        .role(Role.ADMIN)
                        .build());
            }

            // Create Organizer if not exists
            if (!users.existsByUsername("organizer")) {
                users.save(AppUser.builder()
                        .username("organizer")
                        .password(encoder.encode("Organizer12345"))
                        .fullName("Demo Organizer")
                        .role(Role.ORGANIZER)
                        .build());
            }

            // Create Customer if not exists
            if (!users.existsByUsername("customer")) {
                users.save(AppUser.builder()
                        .username("customer")
                        .password(encoder.encode("Customer12345"))
                        .fullName("Demo Customer")
                        .role(Role.CUSTOMER)
                        .build());
            }

            // Create Events independently
            if (events.count() == 0) {

                AppUser organizer = users.findByUsername("organizer")
                        .orElseThrow(() ->
                                new RuntimeException("Organizer not found"));

                events.save(Event.builder()
                        .name("Tech Conference")
                        .venue("Main Auditorium")
                        .date(LocalDateTime.now().plusDays(30))
                        .totalSeats(100)
                        .availableSeats(100)
                        .ticketPrice(25)
                        .organizerId(organizer.getUsername())
                        .build());

                events.save(Event.builder()
                        .name("Music Festival")
                        .venue("City Park")
                        .date(LocalDateTime.now().plusDays(45))
                        .totalSeats(200)
                        .availableSeats(200)
                        .ticketPrice(50)
                        .organizerId(organizer.getUsername())
                        .build());
            }

            System.out.println("================================");
            System.out.println("DATABASE SEEDING COMPLETED");
            System.out.println("Users: " + users.count());
            System.out.println("Events: " + events.count());
            System.out.println("================================");
        };
    }
}