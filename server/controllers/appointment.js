const Appointment = require("../models/appointment");
const User = require("../models/user");
const mongoose = require("mongoose");

async function bookAppointment(req, res) {
    try {
        const { doctorId } = req.body;
        const patientId = req.user.id;

        if (!mongoose.isValidObjectId(doctorId)) {
            return res.status(400).json({
                message: "Invalid doctor ID"
            });
        }

        const doctor = await User.findOne({
            _id: doctorId,
            role: "doctor"
        });

        if (!doctor) {
            return res.status(404).json({
                message: "Doctor not found"
            });
        }
        if (doctor.isAvailable === false) {
            return res.status(400).json({
                message: "Doctor is currently offline"
            });
        }

        const existing = await Appointment.findOne({
            patient: patientId,
            doctor: doctorId,
            status: { $in: ["waiting", "serving"] }
        });

        if (existing) {
            return res.status(400).json({
                message: "You already have an active appointment"
            });
        }

        const lastAppointment = await Appointment.findOne({
            doctor: doctorId
        }).sort({ tokenNumber: -1 });

        const tokenNumber = lastAppointment
            ? lastAppointment.tokenNumber + 1
            : 1;

        const appointment = await Appointment.create({
            patient: patientId,
            doctor: doctorId,
            tokenNumber
        });
        req.app.get("io").emit("queueUpdated");

        res.status(201).json({
            message: "Appointment booked",
            appointment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Please retry booking"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
}

async function getMyAppointments(req, res) {
    try {
        const appointments = await Appointment.find({
            patient: req.user.id
        })
        .populate("doctor", "name email")
        .sort({ createdAt: -1 });

        res.json(appointments);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}
async function getQueueStatus(req, res) {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid appointment ID"
            });
        }

        const appointment = await Appointment.findOne({
            _id: id,
            patient: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found"
            });
        }

        const current = await Appointment.findOne({
            doctor: appointment.doctor,
            status: "serving"
        });

        let patientsAhead = 0;

        if (appointment.status === "waiting") {
            patientsAhead = await Appointment.countDocuments({
                doctor: appointment.doctor,
                tokenNumber: { $lt: appointment.tokenNumber },
                status: { $in: ["waiting", "serving"] }
            });
        }

        res.json({
            yourToken: appointment.tokenNumber,
            currentToken: current ? current.tokenNumber : null,
            patientsAhead,
            status: appointment.status
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

module.exports = {
    bookAppointment,
    getMyAppointments,
    getQueueStatus
};