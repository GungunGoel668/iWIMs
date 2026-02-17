import mongoose from "mongoose";

// ==========================
// WATER DATA SCHEMA
// ==========================
const waterDataSchema = new mongoose.Schema({
  District: { type: String, required: true },
  Panchayat: { type: String, required: true },
  Lat: { type: Number, required: true },
  Long: { type: Number, required: true },
  Jan: { type: Number, default: 0 },
  Feb: { type: Number, default: 0 },
  Mar: { type: Number, default: 0 },
  Apr: { type: Number, default: 0 },
  May: { type: Number, default: 0 },
  Jun: { type: Number, default: 0 },
  Jul: { type: Number, default: 0 },
  Aug: { type: Number, default: 0 },
  Sep: { type: Number, default: 0 },
  Oct: { type: Number, default: 0 },
  Nov: { type: Number, default: 0 },
  Dec: { type: Number, default: 0 }
}, { timestamps: true });

// ==========================
// PRE-SAVE HOOK
// ==========================
waterDataSchema.pre("save", function(next) {
  // Fix District
  if (!this.District || this.District === "NaN") {
    this.District = "Unknown";
  }

  // Fix Panchayat
  if (!this.Panchayat || this.Panchayat === "NaN") {
    this.Panchayat = "Unknown";
  }

  // Ensure numeric fields are numbers
  const numFields = ["Lat","Long","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  numFields.forEach(f => {
    if (this[f] === "" || this[f] === null || isNaN(this[f])) {
      this[f] = 0;
    }
  });

  next();
});

// ==========================
// EXPORT MODEL
// ==========================
export default mongoose.model("WaterData", waterDataSchema);
