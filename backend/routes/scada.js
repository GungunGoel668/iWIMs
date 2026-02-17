import express from "express";
import ScadaDistrict from "../models/ScadaDistrict.js"; // make sure path is correct

const router = express.Router();

// GET all SCADA district data
router.get("/", async (req, res) => {
  try {
    const data = await ScadaDistrict.find(); // fetch all documents

    const formatted = data.map(d => ({
      district: d.district,
      pumpStations: d.pumpStations,
      lccs: d.lccs,
      activePumps: d.activePumps,
      faultPumps: d.faultPumps,
      avgPressure: d.avgPressure,
      avgFlow: d.avgFlow,
      tankLevel: d.tankLevel,
      commStatus: d.commStatus
    }));

    res.json({ success: true, data: formatted });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
});

export default router;
