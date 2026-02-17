import express from "express";
import Analytics from "../models/Analytics.js";
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const data = await Analytics.find({}).lean();
    const formatted = data.map((d) => ({
      id: d.id,
      name: d.name,
      stations: d.stations || [],
      summary: d.summary || {},
      systemStatus: d.systemStatus || {},
      progressSeries: d.progressSeries || [],
      month: d.month,
      year: d.year,
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch analytics data" });
  }
});

export default router;
