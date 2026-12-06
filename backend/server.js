
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(express.json());

// Admin session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 60 * 60 * 1000
    }
}));

// =====================================
// PROTECT ADMIN DASHBOARD
// =====================================

app.get("/admin.html", (req, res) => {

    if (!req.session || !req.session.isAdmin) {
        return res.redirect("/admin-login.html");
    }

    res.sendFile(
        path.join(__dirname, "../frontend/admin.html")
    );
});

// =====================================
// CONNECT FRONTEND FILES
// =====================================

app.use(express.static(
    path.join(__dirname, "../frontend")
));

// =====================================
// CONNECT EVENT ROUTES
// =====================================

const eventRoutes = require("./routes/events");
app.use("/api/events", eventRoutes);

// =====================================
// CONNECT ADMIN ROUTES
// =====================================

const adminRoutes = require("./routes/admin");
app.use("/api/admin", adminRoutes);

// =====================================
// CONNECT REGISTRATION ROUTES
// =====================================

const registrationRoutes = require("./routes/registrations");
app.use("/api/registrations", registrationRoutes);

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {
    res.sendFile(
        path.join(__dirname, "../frontend/index.html")
    );
});

// =====================================
// CONNECT TO MONGODB ATLAS
// =====================================

mongoose.connect(process.env.MONGO_URI)

.then(() => {

    console.log("MongoDB Atlas Connected Successfully!");

    app.listen(3000, () => {
        console.log("Server running on port 3000");
    });

})

.catch((error) => {

    console.log("MongoDB Connection Error:", error.message);

});



