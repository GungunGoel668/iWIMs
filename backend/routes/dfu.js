import express from "express";
import dfureading from "../models/dfureading.js"; // lowercase import

const router = express.Router();

// ---------------- POST: Get DFU Data ----------------
router.post("/get", async (req, res) => {
  try {
    const { city, place, month, year, quarter } = req.body;

    const record = await dfureading.findOne({
      city,
      place,
      month,
      year,
      quarter,
    });

    if (!record) {
      return res.json({ success: false, message: "No data found" });
    }

    return res.json({
      success: true,
      data: record,
    });
  } catch (err) {
    return res.json({ success: false, message: err.message });
  }
});

export default router;
