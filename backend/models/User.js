import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // ADD THESE FIELDS ↓↓↓
  otp: { type: String, default: null },
  otpExpiry: { type: Number, default: null }
});

export default mongoose.model("User", userSchema);
