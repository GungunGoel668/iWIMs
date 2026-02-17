import mongoose from "mongoose";

const analyticsSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    district: { type: String, required: true },
    name: { type: String },
    stations: { type: [String] },
    summary: {
      totalAssets: Number,
      activeAssets: Number,
      flow: Number,
      pressure: Number,
      alerts: Number,
      reported100: Number,
      certified: Number,
    },
    systemStatus: {
      districts: Number,
      stations: Number,
      assets: Number,
      alerts: Number,
      blocks: Number,
      panchayats: Number,
    },
    progressSeries: [
      {
        date: String, // YYYY-MM-DD
        connections: Number,
      },
    ],
    month: { type: Number, required: true },
    year: { type: Number, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Analytics", analyticsSchema);
