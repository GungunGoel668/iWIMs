import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema({
  district: String,
  station: String, // will come from AssetCount
  lcc: String,     // will come from AssetCount
  assetType: String,
  flow: Number,
  pressure: Number,
  status: String
});

export default mongoose.model("Report", ReportSchema);
