package com.ems.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ems.models.Ticket;

public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByUserId(Long userId);
    boolean existsByUserIdAndEventId(Long userId, Long eventId);
    
    // Add this inside TicketRepository.java
    List<Ticket> findByEventOrganizerId(Long organizerId);

    long countByEventId(Long eventId);
}