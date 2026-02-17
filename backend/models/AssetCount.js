import mongoose from "mongoose";

const assetCountSchema = new mongoose.Schema({
  district: { type: String, required: true },
  totalPumpStations: { type: Number, required: true },
  totalLCCs: { type: Number, required: true }
});

export default mongoose.model("AssetCount", assetCountSchema);
