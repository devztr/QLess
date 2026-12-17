const express = require("express");

const {
    getQueue,
    nextPatient,
    updateCurrent
} = require("../controllers/queue");

const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

router.use(protect, authorize("doctor"));

router.get("/", getQueue);
router.post("/next", nextPatient);
router.patch("/current", updateCurrent);

module.exports = router;