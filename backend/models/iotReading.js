import mongoose from "mongoose";

const iotReadingSchema = new mongoose.Schema({
  city: { type: String, required: true },
  deviceId: { type: String, required: true },
  deviceName: { type: String, required: true },
  type: { type: String, default: "Sensor" },
  status: { type: Boolean, default: true },
  temp: { type: Number, default: 25 },
  flow: { type: Number, default: 50 },
  pressure: { type: Number, default: 2 },
  level: { type: Number, default: 50 },
  voltage: { type: Number, default: 230 },
  current: { type: Number, default: 5 },
  power: { type: Number, default: 500 },
  battery: { type: Number, default: 80 },
  updatedAt: { type: Date, default: Date.now },
  district: {
  type: String,
  required: true,
},
});

const IoTReading = mongoose.model("IoTReading", iotReadingSchema);
export default IoTReading;
