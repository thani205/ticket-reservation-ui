package com.example.ticketreservation.service;
import org.springframework.stereotype.Service;

import com.example.ticketreservation.dto.StatsResponse;
import com.example.ticketreservation.model.Reservation;
import com.example.ticketreservation.model.ReservationStatus;
import com.example.ticketreservation.repository.EventRepository;
import com.example.ticketreservation.repository.ReservationRepository;
import com.example.ticketreservation.repository.UserRepository;
@Service public class AdminService{
 private final UserRepository users;
 private final EventRepository events;
 private final ReservationRepository reservations;
 public AdminService(
 UserRepository u,
 EventRepository e,
 ReservationRepository r
 )
 {
 users=u;
 events=e;
 reservations=r;
 }
 
 public StatsResponse stats(){
 var confirmed=reservations.findByStatus(
 ReservationStatus.CONFIRMED
 );
 
 long tickets=confirmed.stream().mapToLong(Reservation::getSeats).sum();
 double revenue=confirmed.stream().mapToDouble(Reservation::getAmount).sum();
 return new StatsResponse(users.count(),events.count(),tickets,revenue);
 }
}
