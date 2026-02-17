import express from "express";
import IoTReading from "../models/iotReading.js";

const router = express.Router();

// GET all IoT readings
router.get("/", async (req, res) => {
  try {
    const data = await IoTReading.find(); // fetch all documents
    res.json({ success: true, data });
  } catch (err) {
    console.error("Error fetching IoT data:", err);
    res.json({ success: false, message: "Server error" });
  }
});

export default router;
