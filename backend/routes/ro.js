import express from "express";
import ROReading from "../models/roreading.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const data = await ROReading.find();
    res.json({ success: true, data });
  } catch (err) {
    console.log("Error fetching RO data:", err);
    res.json({ success: false, message: "Server error" });
  }
});

export default router;