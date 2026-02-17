import express from "express";
import Report from "../models/Report.js";

const router = express.Router();

// GET all reports
router.get("/", async (req, res) => {
  try {
    const reports = await Report.find();
    res.json({ success: true, data: reports });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Server error" });
  }
});

export default router;
