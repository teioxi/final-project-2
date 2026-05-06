// Base URL for your Java Spring Boot Backend
const API_BASE_URL = 'http://localhost:8080/api';

async function apiLogin(email, password) {
    return await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, passwordHash: password })
    });
}

async function apiRegister(userData) {
    return await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            fullName: userData.fullName,
            email: userData.email,
            passwordHash: userData.password, // important
            role: userData.role
        })
    });
}


// --- EVENTS ---

async function apiGetEvents() {
    return await fetch(`${API_BASE_URL}/events/all`, {
        method: 'GET'
    });
}

async function apiCreateEvent(eventData) {
    return await fetch(`${API_BASE_URL}/events/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
    });
}

async function apiUpdateEvent(eventId, eventData, organizerId) {
    return await fetch(`${API_BASE_URL}/events/${eventId}?requesterId=${organizerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
    });
}

async function apiCancelEvent(eventId, organizerId) {
    return await fetch(`${API_BASE_URL}/events/${eventId}/cancel?requesterId=${organizerId}`, {
        method: 'PUT'
    });
}

// --- TICKETS & REGISTRATIONS ---

async function apiRegisterForEvent(userId, eventId) {
    return await fetch(`${API_BASE_URL}/tickets/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId, eventId: eventId })
    });
}

async function apiGetMyTickets(userId) {
    return await fetch(`${API_BASE_URL}/tickets/user/${userId}`, {
        method: 'GET'
    });
}

async function apiGetMyAttendees(organizerId) {
    return await fetch(`${API_BASE_URL}/tickets/organizer/${organizerId}`, {
        method: 'GET'
    });
}