package com.ems.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ems.models.Event;
import com.ems.models.Ticket;
import com.ems.models.User;
import com.ems.repositories.EventRepository;
import com.ems.repositories.TicketRepository;
import com.ems.repositories.UserRepository;

@Service
public class TicketService {

    @Autowired
    private TicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EventRepository eventRepository;

    // Method to create a new ticket (Registration)
    public Ticket registerUserForEvent(Long userId, Long eventId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found."));

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new RuntimeException("Event not found."));

        // Prevent duplicate registrations
        if (ticketRepository.existsByUserIdAndEventId(userId, eventId)) {
            throw new RuntimeException("You are already registered for this event.");
        }

        Ticket ticket = new Ticket();
        ticket.setUser(user);
        ticket.setEvent(event);

        return ticketRepository.save(ticket);
    }

    // NEW: Method to fetch all tickets for a specific user
    public List<Ticket> getTicketsByUserId(Long userId) {
        return ticketRepository.findByUserId(userId);
    }

    public List<Ticket> getAllTickets() {
    return ticketRepository.findAll();
    }
}