
// Get dashboard elements
const registrationTable = document.getElementById("registration-table");
const totalRegistrations = document.getElementById("total-registrations");
const totalEvents = document.getElementById("total-events");

// Check admin login status
async function checkAdminLogin() {
    try {
        const response = await fetch("/api/admin/status");
        const result = await response.json();

        if (!response.ok || !result.isAdmin) {
            window.location.href = "admin-login.html";
            return false;
        }

        return true;

    } catch (error) {
        window.location.href = "admin-login.html";
        return false;
    }
}

// Load registrations
async function loadRegistrations() {
    try {
        const response = await fetch("/api/registrations");

        if (!response.ok) {
            throw new Error("Failed to load registrations");
        }

        const registrations = await response.json();

        // Update total registrations
        totalRegistrations.textContent = registrations.length;

        // Count different registered events
        const eventIds = new Set(
            registrations
                .map(registration => registration.eventId?._id)
                .filter(Boolean)
        );

        totalEvents.textContent = eventIds.size;

        // Clear table
        registrationTable.innerHTML = "";

        if (registrations.length === 0) {
            registrationTable.innerHTML =
                '<tr><td colspan="6">No registrations found.</td></tr>';
            return;
        }

        // Display student records
        registrations.forEach(registration => {
            const row = document.createElement("tr");

            const name = document.createElement("td");
            name.textContent = registration.studentName;

            const studentId = document.createElement("td");
            studentId.textContent = registration.studentId;

            const email = document.createElement("td");
            email.textContent = registration.email;

            const phone = document.createElement("td");
            phone.textContent = registration.phone;

            const eventName = document.createElement("td");
            eventName.textContent =
                registration.eventId?.title || "Event unavailable";

            const date = document.createElement("td");
            date.textContent = new Date(
                registration.registeredAt
            ).toLocaleDateString();

            row.appendChild(name);
            row.appendChild(studentId);
            row.appendChild(email);
            row.appendChild(phone);
            row.appendChild(eventName);
            row.appendChild(date);

            registrationTable.appendChild(row);
        });

    } catch (error) {
        registrationTable.innerHTML =
            '<tr><td colspan="6">Unable to load registrations.</td></tr>';

        console.log("Dashboard Error:", error.message);
    }
}

// Start dashboard after authentication
async function startDashboard() {
    const isAdmin = await checkAdminLogin();

    if (isAdmin) {
        await loadRegistrations();
    }
}

startDashboard();

const logoutButton = document.getElementById("logout-button");

logoutButton.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/admin/logout", {
            method: "POST"
        });

        if (response.ok) {
            window.location.href = "admin-login.html";
        }
    } catch (error) {
        console.log("Logout error:", error.message);
    }
});


// CREATE NEW EVENT
const createEventForm = document.getElementById("create-event-form");
const eventMessage = document.getElementById("event-message");

createEventForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const eventData = {
        title: document.getElementById("event-title").value,
        description: document.getElementById("event-description").value,
        date: document.getElementById("event-date").value,
        location: document.getElementById("event-location").value,
        capacity: Number(document.getElementById("event-capacity").value)
    };

    try {
        const response = await fetch("/api/events", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(eventData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not create event.");
        }

        eventMessage.textContent = "Event created successfully!";
        eventMessage.style.color = "green";

        createEventForm.reset();

    } catch (error) {
        eventMessage.textContent = error.message;
        eventMessage.style.color = "red";

        console.log("Event creation error:", error.message);
    }
});


// LOAD EVENTS IN ADMIN DASHBOARD
const adminEventList = document.getElementById("admin-event-list");

async function loadAdminEvents() {
    try {
        const response = await fetch("/api/events");
        const events = await response.json();

        adminEventList.innerHTML = "";

        if (events.length === 0) {
            adminEventList.textContent = "No events available.";
            return;
        }

        events.forEach(event => {
            const card = document.createElement("div");
            card.className = "admin-event-card";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = event.title;

            const date = document.createElement("p");
            date.textContent = "Date: " +
                new Date(event.date).toLocaleDateString();

            const location = document.createElement("p");
            location.textContent = "Location: " + event.location;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete Event";
            deleteButton.className = "delete-event-button";

            deleteButton.addEventListener("click", async () => {
                const confirmDelete = confirm(
                    "Are you sure you want to delete " + event.title + "?"
                );

                if (!confirmDelete) return;

                try {
                    const deleteResponse = await fetch(
                        "/api/events/" + event._id,
                        { method: "DELETE" }
                    );

                    const result = await deleteResponse.json();

                    if (!deleteResponse.ok) {
                        throw new Error(result.message);
                    }

                    alert(result.message);
                    loadAdminEvents();

                } catch (error) {
                    alert(error.message);
                }
            });

            details.appendChild(title);
            details.appendChild(date);
            details.appendChild(location);

            card.appendChild(details);
            card.appendChild(deleteButton);

            adminEventList.appendChild(card);
        });

    } catch (error) {
        adminEventList.textContent = "Unable to load events.";
        console.log("Event loading error:", error.message);
    }
}

loadAdminEvents();
