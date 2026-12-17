const express = require("express");
const {
    getDoctors,
    getAvailability,
    updateAvailability
} = require("../controllers/doctor");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.get("/", protect, authorize("patient"), getDoctors);
router.get(
    "/availability",
    protect,
    authorize("doctor"),
    getAvailability
);

router.patch(
    "/availability",
    protect,
    authorize("doctor"),
    updateAvailability
);
module.exports = router;