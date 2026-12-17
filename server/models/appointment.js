const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
    patient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    tokenNumber: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["waiting", "serving", "completed", "skipped"],
        default: "waiting"
    }
}, { timestamps: true });

appointmentSchema.index(
    { doctor: 1 },
    {
        unique: true,
        partialFilterExpression: { status: "serving" }
    }
);
module.exports = mongoose.model("Appointment", appointmentSchema);