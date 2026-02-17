import mongoose from "mongoose";

const scadaSchema = new mongoose.Schema({
  district: { type: String, required: true },
  pumpStations: { type: Number, default: 0 },
  lccs: { type: Number, default: 0 },
  activePumps: { type: Number, default: 0 },
  faultPumps: { type: Number, default: 0 },
  avgPressure: { type: Number, default: 0 },  // bar
  avgFlow: { type: Number, default: 0 },      // m³/hr
  tankLevel: { type: Number, default: 0 },    // %
  commStatus: { type: String, default: "Fail" },
  updatedAt: { type: Date, default: Date.now }
});

const ScadaDistrict = mongoose.model("ScadaDistrict", scadaSchema);
export default ScadaDistrict;
