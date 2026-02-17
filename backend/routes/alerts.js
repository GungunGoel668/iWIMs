import express from "express";
import Alert from "../models/Alerts.js";

const router = express.Router();

// Get all alerts
router.get("/", async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ time: -1 }).limit(50);
    res.json({ success: true, data: alerts });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// Acknowledge a single alert
router.post("/ack/:id", async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(
      req.params.id,
      { acknowledged: true },
      { new: true }
    );
    res.json({ success: true, data: alert });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

export default router;
