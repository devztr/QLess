const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    role: {
        type: String,
        enum: ["doctor", "patient"],
        default: "patient"
    }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);