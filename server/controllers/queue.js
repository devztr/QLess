const Appointment = require("../models/appointment");

async function getQueue(req, res) {
    try {
        const queue = await Appointment.find({
            doctor: req.user.id,
            status: { $in: ["waiting", "serving"] }
        })
        .populate("patient", "name")
        .sort({ tokenNumber: 1 });

        res.json(queue);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

async function nextPatient(req, res) {
    try {
        const current = await Appointment.findOne({
            doctor: req.user.id,
            status: "serving"
        });

        if (current) {
            return res.status(400).json({
                message: "Complete or skip the current patient first"
            });
        }

        const next = await Appointment.findOneAndUpdate(
            {
                doctor: req.user.id,
                status: "waiting"
            },
            { status: "serving" },
            {
                sort: { tokenNumber: 1 },
                new: true
            }
        ).populate("patient", "name");

        if (!next) {
            return res.status(404).json({
                message: "No waiting patients"
            });
        }
        req.app.get("io").emit("queueUpdated");

        res.json({
            message: "Next patient called",
            appointment: next
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "A patient is already being served"
            });
        }

        res.status(500).json({ message: error.message });
    }
}

async function updateCurrent(req, res) {
    try {
        const { status } = req.body;

        if (!["completed", "skipped"].includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        const appointment = await Appointment.findOneAndUpdate(
            {
                doctor: req.user.id,
                status: "serving"
            },
            { status },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({
                message: "No active patient"
            });
        }
        req.app.get("io").emit("queueUpdated");

        res.json({
            message: `Appointment ${status}`,
            appointment
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = { getQueue, nextPatient, updateCurrent };