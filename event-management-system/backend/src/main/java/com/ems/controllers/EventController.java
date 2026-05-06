package com.ems.controllers;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.ems.models.Event;
import com.ems.models.User;
import com.ems.repositories.UserRepository;
import com.ems.services.EventService;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*", allowedHeaders = "*", methods = {
    RequestMethod.GET, 
    RequestMethod.POST, 
    RequestMethod.PUT, 
    RequestMethod.DELETE, 
    RequestMethod.OPTIONS
})
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/all")
    public List<Event> getAllEvents() {
        return eventService.getAllEvents();
    }

    @PostMapping("/create")
    public ResponseEntity<Event> createEvent(@RequestBody Map<String, Object> payload) {
        Event event = new Event();
        event.setTitle((String) payload.get("title"));
        event.setDescription((String) payload.get("description"));
        event.setEventType((String) payload.get("eventType"));
        event.setCapacityLimit((Integer) payload.get("capacityLimit"));
        event.setEventDate(LocalDateTime.parse((String) payload.get("eventDate")));

        // Extract organizerId and link the user
        Long organizerId = Long.valueOf(payload.get("organizerId").toString());
        User organizer = userRepository.findById(organizerId)
                .orElseThrow(() -> new RuntimeException("Organizer not found"));
        event.setOrganizer(organizer);

        Event savedEvent = eventService.createEvent(event);
        return new ResponseEntity<>(savedEvent, HttpStatus.CREATED);
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<?> cancelEvent(@PathVariable Long id, @RequestParam Long requesterId) {
        Event event = eventService.getEventById(id);
        
        if (!event.getOrganizer().getId().equals(requesterId)) {
            return new ResponseEntity<>("Unauthorized", HttpStatus.FORBIDDEN);
        }

        event.setStatus("CANCELLED");
        eventService.createEvent(event); // .save() works for updates too
        return ResponseEntity.ok("Event moved to Archive");
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateEvent(@PathVariable Long id, @RequestBody Event details, @RequestParam Long requesterId) {
        Event event = eventService.getEventById(id);
        
        // Security: Only the owner can edit
        if (!event.getOrganizer().getId().equals(requesterId)) {
            return new ResponseEntity<>("Unauthorized to edit this event.", HttpStatus.FORBIDDEN);
        }
        
        Event updated = eventService.updateEvent(id, details);
        return ResponseEntity.ok(updated);
    }
}