
const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { password } = req.body;

        if (!password || !process.env.ADMIN_PASSWORD_HASH) {
            return res.status(400).json({
                message: "Password is required."
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            process.env.ADMIN_PASSWORD_HASH
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Incorrect admin password."
            });
        }

        req.session.isAdmin = true;

        res.json({
            message: "Admin login successful!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Login error."
        });
    }
});

// CHECK ADMIN LOGIN STATUS
router.get("/status", (req, res) => {
    res.json({
        isAdmin: req.session.isAdmin === true
    });
});

// ADMIN LOGOUT
router.post("/logout", (req, res) => {
    req.session.destroy(() => {
        res.json({
            message: "Admin logged out successfully."
        });
    });
});

module.exports = router;

