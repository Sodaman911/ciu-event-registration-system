
const express = require("express");
const router = express.Router();

const Event = require("../models/Event");
const Registration = require("../models/Registration");

// CREATE EVENT (ADMIN ONLY)
router.post("/", async (req, res) => {
    if (!req.session || !req.session.isAdmin) {
        return res.status(401).json({
            message: "Unauthorized. Admin login required."
        });
    }

    try {
        const { title, description, date, location, capacity } = req.body;

        if (!title || !date || !location || !capacity) {
            return res.status(400).json({
                message: "Please fill in all required fields."
            });
        }

        if (!Number.isInteger(Number(capacity)) || Number(capacity) < 1) {
            return res.status(400).json({
                message: "Capacity must be a positive whole number."
            });
        }

        const newEvent = new Event({
            title,
            description,
            date,
            location,
            capacity: Number(capacity)
        });

        const savedEvent = await newEvent.save();

        res.status(201).json({
            message: "Event created successfully!",
            event: savedEvent
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// GET ALL EVENTS (PUBLIC)
router.get("/", async (req, res) => {
    try {
        const events = await Event.find().sort({ date: 1 });
        res.status(200).json(events);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// DELETE EVENT (ADMIN ONLY)
router.delete("/:id", async (req, res) => {
    if (!req.session || !req.session.isAdmin) {
        return res.status(401).json({
            message: "Unauthorized. Admin login required."
        });
    }

    try {
        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found."
            });
        }

        const registrations = await Registration.countDocuments({
            eventId: event._id
        });

        if (registrations > 0) {
            return res.status(400).json({
                message: "This event has student registrations and cannot be deleted."
            });
        }

        await Event.findByIdAndDelete(req.params.id);

        res.json({
            message: "Event deleted successfully!"
        });

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;





