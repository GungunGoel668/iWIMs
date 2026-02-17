import mongoose from "mongoose";

const dfuSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  city: String,
  place: String,
  month: String,
  year: Number,
  quarter: String,
  temperature: Number,
  battery: Number,
  pressure: Number,
  flow: Number,
  level: Number,
  quality: Number,
  status: String,
  timestamp: { type: Date, default: Date.now }
});

// model name will create collection 'dfureadings' by default
const dfureading = mongoose.model("dfureading", dfuSchema);

export default dfureading;
