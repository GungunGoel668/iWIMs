import express from "express";
import Report from "../models/Report.js";
import AssetCount from "../models/AssetCount.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const reports = await Report.find();

    // Fetch all asset counts
    const assets = await AssetCount.find();

    // Merge asset info into report by district
    const reportWithAssets = reports.map((r) => {
      const asset = assets.find(a => a.district === r.district);
      return {
        ...r._doc,
        pumpStations: asset?.totalPumpStations || 0,
        lccs: asset?.totalLCCs || 0
      };
    });

    res.json({
      success: true,
      data: reportWithAssets
    });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

export default router;
