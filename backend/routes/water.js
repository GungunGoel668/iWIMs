import express from "express";
import WaterData from "../models/WaterData.js";

const router = express.Router();

// GET all water points
router.get("/all", async (req, res) => {
  const list = await WaterData.find();
  res.json(list);
});

export default router;