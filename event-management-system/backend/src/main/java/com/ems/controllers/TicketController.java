package com.ems.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.ems.models.Ticket;
import com.ems.repositories.TicketRepository;
import com.ems.services.TicketService;

@RestController
@RequestMapping("/api/tickets")
@CrossOrigin(origins = "http://127.0.0.1:5500")
public class TicketController {

    // --- FIXED: Added missing TicketService autowiring ---
    @Autowired
    private TicketService ticketService;

    @Autowired
    private TicketRepository ticketRepository;

    // Endpoint to Register for an event
    @PostMapping("/register")
    public ResponseEntity<?> registerForEvent(@RequestBody Map<String, Long> payload) {
        try {
            Long userId = payload.get("userId");
            Long eventId = payload.get("eventId");
            
            Ticket newTicket = ticketService.registerUserForEvent(userId, eventId);
            return new ResponseEntity<>(newTicket, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    // Endpoint to Get all tickets for a specific user
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Ticket>> getMyTickets(@PathVariable Long userId) {
        List<Ticket> tickets = ticketService.getTicketsByUserId(userId);
        return new ResponseEntity<>(tickets, HttpStatus.OK);
    }

    // Endpoint: GET http://localhost:8080/api/tickets/all
    @GetMapping("/all")
    public ResponseEntity<List<Ticket>> getAllRegistrations() {
        List<Ticket> tickets = ticketService.getAllTickets();
        return new ResponseEntity<>(tickets, HttpStatus.OK);
    }

    // Endpoint: GET http://localhost:8080/api/tickets/organizer/{id}
    @GetMapping("/organizer/{organizerId}")
    public ResponseEntity<List<Ticket>> getAttendeesByOrganizer(@PathVariable Long organizerId) {
        // Now using the repository we injected above
        List<Ticket> attendees = ticketRepository.findByEventOrganizerId(organizerId);
        return ResponseEntity.ok(attendees);
    }
}