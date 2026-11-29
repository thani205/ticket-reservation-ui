package com.example.ticketreservation.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.example.ticketreservation.model.Reservation;
import com.example.ticketreservation.model.ReservationStatus;

public interface ReservationRepository extends MongoRepository<Reservation, String> {
    List<Reservation> findByCustomerId(String customerId);
    List<Reservation> findByEventId(String eventId);
    List<Reservation> findByStatus(ReservationStatus status);
    boolean existsByEventIdAndStatus(String eventId, ReservationStatus status);
    boolean existsByCustomerIdAndStatus(String customerId, ReservationStatus status);
}
