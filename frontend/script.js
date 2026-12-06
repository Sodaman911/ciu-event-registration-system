
// Get the event container
const eventList = document.getElementById("event-list");

// Get registration form elements
const registrationForm = document.getElementById("registration-form");
const registrationMessage = document.getElementById("registration-message");

// Load events from backend
async function loadEvents() {
    try {
        const response = await fetch("/api/events");

        if (!response.ok) {
            throw new Error("Failed to load events");
        }

        const events = await response.json();
        eventList.innerHTML = "";

        if (events.length === 0) {
            eventList.textContent = "No events available right now.";
            return;
        }

        events.forEach(event => {
            const card = document.createElement("div");
            card.className = "event-card";

            const title = document.createElement("h3");
            title.textContent = event.title;

            const description = document.createElement("p");
            description.textContent = event.description || "No description available";

            const date = document.createElement("p");
            date.textContent = "Date: " + new Date(event.date).toLocaleDateString();

            const location = document.createElement("p");
            location.textContent = "Location: " + event.location;

            const capacity = document.createElement("p");
            capacity.textContent = "Capacity: " + event.capacity;

            // Register button
            const registerButton = document.createElement("button");
            registerButton.textContent = "Register Now";

            registerButton.addEventListener("click", () => {
                document.getElementById("eventId").value = event._id;

                registrationMessage.textContent =
                    "Registering for: " + event.title;

                registrationMessage.style.color = "#172554";

                document.getElementById("registration").scrollIntoView({
                    behavior: "smooth"
                });
            });

            card.appendChild(title);
            card.appendChild(description);
            card.appendChild(date);
            card.appendChild(location);
            card.appendChild(capacity);
            card.appendChild(registerButton);

            eventList.appendChild(card);
        });

    } catch (error) {
        eventList.textContent =
            "Unable to load events. Please try again later.";

        console.log("Error loading events:", error.message);
    }
}

// Submit student registration
registrationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const registrationData = {
        studentName: document.getElementById("studentName").value,
        studentId: document.getElementById("studentId").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        eventId: document.getElementById("eventId").value
    };

    if (!registrationData.eventId) {
        registrationMessage.textContent = "Please select an event first.";
        registrationMessage.style.color = "red";
        return;
    }

    try {
        const response = await fetch("/api/registrations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(registrationData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed");
        }

        registrationMessage.textContent = result.message;
        registrationMessage.style.color = "green";

        registrationForm.reset();

    } catch (error) {
        registrationMessage.textContent = error.message;
        registrationMessage.style.color = "red";

        console.log("Registration error:", error.message);
    }
});

// Load events when page opens
loadEvents();

