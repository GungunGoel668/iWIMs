import mongoose from "mongoose";

// Helper to generate random numbers
const rand = (min, max, decimals = 0) => {
  const value = Math.random() * (max - min) + min;
  return decimals > 0 ? +value.toFixed(decimals) : Math.floor(value);
};

const roreadingSchema = new mongoose.Schema({
  district: { type: String, required: true },
  flow: { type: Number, default: () => rand(150, 200) },          // L/min
  pressure: { type: Number, default: () => rand(2.0, 3.5, 1) },   // bar
  tds: { type: Number, default: () => rand(40, 80) },             // ppm
  temp: { type: Number, default: () => rand(24, 30, 1) },         // °C
  status: { type: String, default: () => ["Running", "Standby", "Maintenance"][rand(0, 2)] },
  updatedAt: { type: Date, default: Date.now },
});

const ROReading = mongoose.model("roreading", roreadingSchema);
export default ROReading;
