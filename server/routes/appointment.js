const express = require("express");

const {
    bookAppointment,
    getMyAppointments,
    getQueueStatus
} = require("../controllers/appointment");

const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.post("/", protect, authorize("patient"), bookAppointment);

router.get("/my", protect, authorize("patient"), getMyAppointments);

router.get("/my/:id/status",
    protect,
    authorize("patient"),
    getQueueStatus
);

module.exports = router;