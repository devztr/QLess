const User = require("../models/user");

async function getDoctors(req, res) {
    try {
        const doctors = await User.find({
            role: "doctor"
        }).select("name email isAvailable");

        res.json(doctors);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch doctors"
        });
    }
}
async function getAvailability(req, res) {
    try {
        const doctor = await User.findById(req.user.id);

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        res.json({
            isAvailable: doctor.isAvailable
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

async function updateAvailability(req, res) {
    try {
        const { isAvailable } = req.body;

        if (typeof isAvailable !== "boolean") {
            return res.status(400).json({
                message: "Invalid availability status"
            });
        }

        const doctor = await User.findByIdAndUpdate(
            req.user.id,
            { isAvailable },
            { new: true }
        );

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }

        req.app.get("io").emit("queueUpdated");

        res.json({
            message: isAvailable ? "You are online" : "You are offline",
            isAvailable: doctor.isAvailable
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}
module.exports = {
    getDoctors,
    getAvailability,
    updateAvailability
};