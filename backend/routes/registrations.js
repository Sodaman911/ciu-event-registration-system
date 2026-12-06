
const express = require("express");
const router = express.Router();

const Registration = require("../models/Registration");
const Event = require("../models/Event");

// =====================================
// GET ALL REGISTRATIONS (ADMIN ONLY)
// =====================================

router.get("/", async (req, res) => {

    // Check admin login
    if (!req.session || !req.session.isAdmin) {
        return res.status(401).json({
            message: "Unauthorized. Admin login required."
        });
    }

    try {
        const registrations = await Registration.find()
            .populate("eventId", "title date location")
            .sort({ registeredAt: -1 });

        res.status(200).json(registrations);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// =====================================
// REGISTER A STUDENT FOR AN EVENT
// =====================================

router.post("/", async (req, res) => {

    try {
        const {
            studentName,
            studentId,
            email,
            phone,
            eventId
        } = req.body;

        // Check whether event exists
        const event = await Event.findById(eventId);

        if (!event) {
            return res.status(404).json({
                message: "Event not found."
            });
        }

        // Check duplicate registration
        const existingRegistration = await Registration.findOne({
            studentId: studentId,
            eventId: eventId
        });

        if (existingRegistration) {
            return res.status(400).json({
                message: "You have already registered for this event."
            });
        }

        // Check event capacity
        const totalRegistrations = await Registration.countDocuments({
            eventId: eventId
        });

        if (totalRegistrations >= event.capacity) {
            return res.status(400).json({
                message: "Sorry, this event is fully booked."
            });
        }

        // Create new registration
        const newRegistration = new Registration({
            studentName,
            studentId,
            email,
            phone,
            eventId
        });

        const savedRegistration = await newRegistration.save();

        res.status(201).json({
            message: "Registration successful!",
            registration: savedRegistration
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;



