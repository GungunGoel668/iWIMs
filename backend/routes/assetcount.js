import express from "express";
import AssetCount from "../models/AssetCount.js";

const router = express.Router();

// INSERT Asset Count for ALL districts
router.post("/insert", async (req, res) => {
  try {
    const districts = req.body;

    if (!Array.isArray(districts)) {
      return res.json({ success: false, message: "Input must be an array" });
    }

    await AssetCount.deleteMany();  // Optional: remove old data

    const inserted = await AssetCount.insertMany(districts);

    res.json({
      success: true,
      message: "Asset counts added successfully",
      data: inserted
    });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

export default router;
