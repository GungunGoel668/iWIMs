import mongoose from "mongoose";

const solarReadingSchema = new mongoose.Schema({
  district: { type: String, required: true },
  solarPlant: { type: String, required: true },
  inverter: { type: String, required: true },
  generation: { type: Number, default: 0 },      // kWh
  voltage: { type: Number, default: 0 },         // V
  temperature: { type: Number, default: 0 },     // °C
  batteryLevel: { type: Number, default: 0 },    // %
  status: { type: String, default: "Offline" }, 
  updatedAt: { type: Date, default: Date.now },
});

const SolarReading = mongoose.model("SolarReading", solarReadingSchema);
export default SolarReading;
