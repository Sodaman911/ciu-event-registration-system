
// Get login form elements
const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("login-message");

// Handle admin login
loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const password = document.getElementById("password").value;

    try {

        const response = await fetch("/api/admin/login", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                password: password
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        loginMessage.textContent = "Login successful! Redirecting...";
        loginMessage.style.color = "green";

        // Open admin dashboard
        setTimeout(() => {
            window.location.href = "admin.html";
        }, 1000);

    } catch (error) {

        loginMessage.textContent = error.message;
        loginMessage.style.color = "red";

    }

});
