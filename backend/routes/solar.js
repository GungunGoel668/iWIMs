// routes/solar.js
import express from "express";
import SolarReading from "../models/solarReading.js";

const router = express.Router();

// GET all solar data for displaying blocks
router.get("/", async (req, res) => {
  try {
    const data = await SolarReading.find({}).sort({ updatedAt: -1 });
    res.json({ success: true, data });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// POST to get single district data (existing)
router.post("/get", async (req, res) => {
  try {
    const { district } = req.body;
    const record = await SolarReading.findOne({ district }).sort({ updatedAt: -1 });
    if (!record) return res.json({ success: false, message: "No data found" });
    res.json({ success: true, data: record });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

export default router;
