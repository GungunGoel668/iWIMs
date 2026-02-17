import mongoose from "mongoose";

const alertSchema = new mongoose.Schema({
  city: String,
  tankNumber: Number,
  area: String,
  message: String,
  severity: String,
  time: { type: Date, default: Date.now },
  acknowledged: { type: Boolean, default: false },
  temp: Number,
  pressure: Number,
  flow: Number,
  level: Number,
});

const Alert = mongoose.model("Alert", alertSchema);
export default Alert;
