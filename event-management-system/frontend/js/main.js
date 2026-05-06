/**
 * EMS MASTER JAVASCRIPT - FINAL COMPLETE VERSION
 */

// --- 1. GLOBAL STATE & SESSION ---
let showingArchive = false;
let showingArchivedTickets = false;
let showingArchivedAttendees = false;
let confirmActionCallback = null;

function enforceRoleAccess() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    const isLoginPage = window.location.pathname.includes('login.html');
    
    if (!currentUser && !isLoginPage) {
        window.location.href = 'login.html'; 
        return;
    }
    if (currentUser && isLoginPage) {
        window.location.href = 'index.html';
        return;
    }

    if (currentUser) {
        const userRole = (currentUser.role || '').toUpperCase();
        const createBtn = document.getElementById('create-event-btn');
        const organizerItems = document.querySelectorAll('.organizer-only');
        const attendeeItems = document.querySelectorAll('.attendee-only');

        if (userRole === 'ORGANIZER') {
            if (createBtn) { createBtn.classList.remove('hidden'); createBtn.style.display = 'block'; }
            organizerItems.forEach(item => { item.classList.remove('hidden'); item.style.display = 'block'; });
            attendeeItems.forEach(item => { item.classList.add('hidden'); item.style.display = 'none'; });
            document.getElementById('page-title').innerText = "Organizer Dashboard";
        } else {
            if (createBtn) { createBtn.classList.add('hidden'); createBtn.style.display = 'none'; }
            organizerItems.forEach(item => { item.classList.add('hidden'); item.style.display = 'none'; });
            attendeeItems.forEach(item => { item.classList.remove('hidden'); item.style.display = 'block'; });
            document.getElementById('page-title').innerText = "Available Events";
        }
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// --- 2. NAVIGATION & TAB RESET ---
function showSection(sectionId) {
    const sections = ['dashboard-section', 'manage-section', 'registrations-section', 'tickets-section'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });

    const target = document.getElementById(`${sectionId}-section`);
    if (target) target.classList.remove('hidden');

    document.querySelectorAll('#sidebar-menu li').forEach(li => li.classList.remove('active'));
    const activeMenuItem = document.getElementById(`menu-${sectionId}`);
    if (activeMenuItem) activeMenuItem.classList.add('active');

    // Reset Archive states when switching tabs
    showingArchive = false;
    showingArchivedTickets = false;
    showingArchivedAttendees = false;

    // Load fresh data
    if (sectionId === 'manage') loadManageEvents();
    else if (sectionId === 'registrations') loadAttendeeList();
    else if (sectionId === 'tickets') loadMyTickets();
    else loadEvents();
}

// --- 3. ARCHIVE TOGGLES ---
function toggleArchiveView() {
    showingArchive = !showingArchive;
    document.getElementById('active-manage-container').classList.toggle('hidden', showingArchive);
    document.getElementById('archive-manage-container').classList.toggle('hidden', !showingArchive);
    document.getElementById('toggle-archive-btn').innerText = showingArchive ? "🔙 Back" : "📂 View Archive";
}

function toggleAttendeeArchiveView() {
    showingArchivedAttendees = !showingArchivedAttendees;
    document.getElementById('active-attendee-container').classList.toggle('hidden', showingArchivedAttendees);
    document.getElementById('archive-attendee-container').classList.toggle('hidden', !showingArchivedAttendees);
    document.getElementById('toggle-attendee-archive-btn').innerText = showingArchivedAttendees ? "🔙 Back" : "📂 View Cancelled";
}

function toggleTicketArchiveView() {
    showingArchivedTickets = !showingArchivedTickets;
    document.getElementById('active-tickets-container').classList.toggle('hidden', showingArchivedTickets);
    document.getElementById('archive-tickets-container').classList.toggle('hidden', !showingArchivedTickets);
    document.getElementById('toggle-tickets-btn').innerText = showingArchivedTickets ? "🔙 Back" : "📂 View Cancelled";
}

// --- 4. DATA LOADING & RENDERING ---
function formatDate(dateStr) {
    if(!dateStr) return "TBA";
    return new Date(dateStr).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function loadEvents() {
    const grid = document.getElementById('events-grid');
    if (!grid) return;
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    try {
        const resp = await apiGetEvents();
        if (resp.ok) {
            const events = await resp.json();
            grid.innerHTML = events.filter(e => e.status !== 'CANCELLED').map(event => {
                const priceDisplay = event.eventType === 'Paid' ? ` - ₱${(event.price || 0).toFixed(2)}` : '';
                return `
                <div class="event-card" onclick='openDetailModal(${JSON.stringify(event).replace(/'/g, "&apos;")})'>
                    <span class="event-badge">${event.eventType}${priceDisplay}</span>
                    <h3>${event.title}</h3>
                    <p style="font-size: 0.85rem; color: var(--accent-purple);">👤 ${event.organizer?.fullName || 'Organizer'}</p>
                    <div class="registration-status" style="font-size: 0.8rem; margin: 10px 0;">
                        📊 ${event.registeredCount} / ${event.capacityLimit} Registered
                    </div>
                    <p style="font-size: 0.85rem; color: var(--text-secondary);">📅 ${formatDate(event.eventDate)}</p>
                    ${currentUser?.role === 'ATTENDEE' ? `<button class="btn-primary w-100" style="margin-top:1rem" onclick="event.stopPropagation(); registerForEvent(${currentUser.id}, ${event.id})">Register</button>` : ''}
                </div>`;
            }).join('');
        }
    } catch (e) { console.error(e); }
}

async function loadManageEvents() {
    const activeGrid = document.getElementById('manage-grid');
    const archiveGrid = document.getElementById('archive-grid');
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const resp = await apiGetEvents();
    
    if (resp.ok) {
        const events = await resp.json();
        const myEvents = events.filter(e => e.organizer?.id == user.id);
        
        activeGrid.innerHTML = ''; archiveGrid.innerHTML = '';
        myEvents.forEach(event => {
            const card = document.createElement('div');
            card.className = 'event-card';
            card.onclick = () => openDetailModal(event);
            const price = event.eventType === 'Paid' ? ` - ₱${(event.price || 0).toFixed(2)}` : '';

            if (event.status === 'CANCELLED') {
                card.innerHTML = `<span class="event-badge" style="background:var(--text-secondary)">ARCHIVED</span><h3>${event.title}</h3><p>Cancelled Event</p>`;
                archiveGrid.appendChild(card);
            } else {
                const eventJson = JSON.stringify(event).replace(/'/g, "&apos;");
                card.innerHTML = `
                <div class="manage-btns">
                    <button class="btn-icon" onclick='openEditModal(${eventJson}, event)'>✏️</button>
                    <button class="btn-icon" onclick="event.stopPropagation(); cancelEvent(${event.id})">🚫</button>
                </div>
                <span class="event-badge">${event.eventType}${price}</span>
                <h3>${event.title}</h3>
                <p>📊 ${event.registeredCount} Registered</p>
                <p style="font-size:0.8rem">📅 ${formatDate(event.eventDate)}</p>`;
                activeGrid.appendChild(card);
            }
        });
    }
}

async function loadAttendeeList() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const activeBody = document.getElementById('active-attendee-table-body');
    const archiveBody = document.getElementById('archive-attendee-table-body');
    try {
        const resp = await apiGetMyAttendees(user.id);
        if (resp.ok) {
            const tickets = await resp.json();
            const renderRow = (t) => `
                <tr>
                    <td><strong>${t.event.title}</strong></td>
                    <td>${t.user.fullName}</td>
                    <td><a href="mailto:${t.user.email}" class="attendee-email">${t.user.email}</a></td>
                    <td><code>${t.ticketCode}</code></td>
                    <td><span class="status-pill ${t.event.status === 'CANCELLED' ? 'status-cancelled' : 'status-confirmed'}">${t.event.status === 'CANCELLED' ? 'Cancelled' : 'Confirmed'}</span></td>
                </tr>`;
            activeBody.innerHTML = tickets.filter(t => t.event.status !== 'CANCELLED').map(renderRow).join('') || '<tr><td colspan="5" style="text-align:center">No active attendees.</td></tr>';
            archiveBody.innerHTML = tickets.filter(t => t.event.status === 'CANCELLED').map(renderRow).join('') || '<tr><td colspan="5" style="text-align:center">No archived data.</td></tr>';
        }
    } catch (e) { console.error(e); }
}

async function loadMyTickets() {
    const user = JSON.parse(localStorage.getItem('currentUser'));
    const activeGrid = document.getElementById('tickets-grid');
    const archiveGrid = document.getElementById('archive-tickets-grid');
    try {
        const resp = await apiGetMyTickets(user.id);
        if (resp.ok) {
            const tickets = await resp.json();
            activeGrid.innerHTML = ''; archiveGrid.innerHTML = '';
            tickets.forEach(t => {
                if (t.event.status === 'CANCELLED') {
                    archiveGrid.innerHTML += `<div class="event-card" style="opacity:0.7"><h3>${t.event.title}</h3><p style="color:var(--accent-red)">Cancelled</p></div>`;
                } else {
                    const qrId = `qrcode-${t.ticketCode}`;
                    activeGrid.innerHTML += `<div class="event-card"><h3>${t.event.title}</h3><div id="${qrId}" style="margin:10px auto"></div><p>Code: ${t.ticketCode}</p></div>`;
                    setTimeout(() => new QRCode(document.getElementById(qrId), { text: t.ticketCode, width: 128, height: 128 }), 100);
                }
            });
        }
    } catch (e) { console.error(e); }
}

// --- 5. CRUD ACTIONS & MODALS ---
function getNowString() {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
}

function openModal() {
    document.getElementById('event-date').min = getNowString();
    document.getElementById('event-modal').classList.remove('hidden');
}
function closeModal() { document.getElementById('event-modal').classList.add('hidden'); }
function closeEditModal() { document.getElementById('edit-modal').classList.add('hidden'); }

function openEditModal(event, e) {
    if(e) e.stopPropagation();
    document.getElementById('edit-event-date').min = getNowString();
    document.getElementById('edit-event-id').value = event.id;
    document.getElementById('edit-event-title').value = event.title;
    document.getElementById('edit-event-desc').value = event.description;
    document.getElementById('edit-event-type').value = event.eventType;
    document.getElementById('edit-event-price').value = event.price || 0;
    document.getElementById('edit-price-group').style.display = event.eventType === 'Paid' ? 'block' : 'none';
    document.getElementById('edit-event-capacity').value = event.capacityLimit;
    if (event.eventDate) document.getElementById('edit-event-date').value = event.eventDate.substring(0, 16);
    document.getElementById('edit-modal').classList.remove('hidden');
}

function openDetailModal(event) {
    const price = event.eventType === 'Paid' ? `₱${(event.price || 0).toFixed(2)}` : 'Free';
    document.getElementById('detail-body').innerHTML = `
        <h2 style="color:var(--accent-purple)">${event.title}</h2>
        <p><strong>Organizer:</strong> ${event.organizer?.fullName}</p>
        <hr><p style="margin:10px 0">${event.description || 'No description.'}</p><hr>
        <p>📅 ${formatDate(event.eventDate)}</p>
        <p>📍 Type: ${event.eventType} (${price})</p>
    `;
    document.getElementById('detail-modal').classList.remove('hidden');
}

function closeDetailModal() { document.getElementById('detail-modal').classList.add('hidden'); }

// --- 6. FORM SUBMISSIONS ---
const createEventForm = document.getElementById('create-event-form');
if (createEventForm) {
    createEventForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const eventData = {
            title: document.getElementById('event-title').value,
            description: document.getElementById('event-desc').value,
            eventType: document.getElementById('event-type').value,
            capacityLimit: parseInt(document.getElementById('event-capacity').value),
            price: parseFloat(document.getElementById('event-price').value) || 0,
            eventDate: document.getElementById('event-date').value,
            organizerId: user.id 
        };
        const resp = await apiCreateEvent(eventData);
        if (resp.ok) { closeModal(); loadEvents(); showFeedback('success', 'Created', 'Event created successfully!'); }
    });
}

const editEventForm = document.getElementById('edit-event-form');
if (editEventForm) {
    editEventForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const eventId = document.getElementById('edit-event-id').value;
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const updatedData = {
            title: document.getElementById('edit-event-title').value,
            description: document.getElementById('edit-event-desc').value,
            eventType: document.getElementById('edit-event-type').value,
            capacityLimit: parseInt(document.getElementById('edit-event-capacity').value),
            price: parseFloat(document.getElementById('edit-event-price').value) || 0,
            eventDate: document.getElementById('edit-event-date').value
        };
        const resp = await apiUpdateEvent(eventId, updatedData, user.id);
        if (resp.ok) { closeEditModal(); loadManageEvents(); loadEvents(); showFeedback('success', 'Updated', 'Event saved!'); }
    });
}

function cancelEvent(id) {
    openConfirmModal("Cancel this event?", async () => {
        const user = JSON.parse(localStorage.getItem('currentUser'));
        const resp = await apiCancelEvent(id, user.id);
        if (resp.ok) { loadManageEvents(); loadEvents(); showFeedback('success', 'Cancelled', 'Event archived.'); }
    });
}

async function registerForEvent(userId, eventId) {
    const resp = await apiRegisterForEvent(userId, eventId);
    if (resp.ok) { showFeedback('success', 'Success', 'You are registered!'); loadEvents(); }
    else { showFeedback('error', 'Failed', await resp.text()); }
}

// --- 7. UTILITY MODALS ---
function openConfirmModal(msg, callback) {
    document.getElementById('confirm-message').innerText = msg;
    confirmActionCallback = callback;
    document.getElementById('confirm-modal').classList.remove('hidden');
}

function closeConfirmModal() { document.getElementById('confirm-modal').classList.add('hidden'); }

const confirmBtn = document.getElementById('confirm-action-btn');
if (confirmBtn) {
    confirmBtn.onclick = async function() {
        const action = confirmActionCallback;
        closeConfirmModal();
        if (action) await action();
    };
}

function showFeedback(type, title, msg) {
    document.getElementById('feedback-title').innerText = title;
    document.getElementById('feedback-message').innerText = msg;
    document.getElementById('feedback-modal').classList.remove('hidden');
}
function closeFeedbackModal() { document.getElementById('feedback-modal').classList.add('hidden'); }

// Type dropdown listener for Create/Edit
document.getElementById('event-type')?.addEventListener('change', function() {
    document.getElementById('create-price-group').style.display = this.value === 'Paid' ? 'block' : 'none';
});
document.getElementById('edit-event-type')?.addEventListener('change', function() {
    document.getElementById('edit-price-group').style.display = this.value === 'Paid' ? 'block' : 'none';
});

// --- INIT ---
window.onload = () => {
    enforceRoleAccess();
    showSection('dashboard');
};