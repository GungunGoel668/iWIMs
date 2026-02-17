// ======================================
// IMPORTS
// ======================================
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import nodemailer from "nodemailer";

// Models
import User from "./models/User.js";
import ScadaDistrict from "./models/ScadaDistrict.js";
import Report from "./models/Report.js";
import dfureading from "./models/dfureading.js";
import ROReading from "./models/roreading.js";
import SolarReading from "./models/solarReading.js";
import IoTReading from "./models/iotReading.js";
import Alert from "./models/Alerts.js";
import WaterData from "./models/WaterData.js";
import Analytics from "./models/Analytics.js";
import AssetCount from "./models/AssetCount.js";


// Routes
import dfuRoutes from "./routes/dfu.js";
import roRoutes from "./routes/ro.js";
import solarRoutes from "./routes/solar.js";
import alertRoutes from "./routes/alerts.js";
import scadaRoutes from "./routes/scada.js";
import reportsRoutes from "./routes/reports.js";
import iotRoutes from "./routes/iot.js";
import waterRoutes from "./routes/water.js";
import analyticsRoutes from "./routes/analytics.js";
import assetCountRoutes from "./routes/assetcount.js";
// ======================================
// EXPRESS SETUP
// ======================================
const app = express();
app.use(cors());
app.use(express.json());
// Register Routes
app.use("/api/alerts", alertRoutes);
app.use("/api/dfu", dfuRoutes);
app.use("/api/ro", roRoutes);
app.use("/api/solar", solarRoutes);
app.use("/api/scada", scadaRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/iot", iotRoutes);
app.use("/water", waterRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/asset-count", assetCountRoutes);

// ======================================
// MONGODB CONNECTION
// ======================================
mongoose
  .connect("mongodb://127.0.0.1:27017/wims_auth", {
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log("✅ MongoDB Connected (wims_auth)"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// ======================================
// AUTH APIs
// ======================================
app.post("/auth/signup", async (req, res) => {
  try {
    const { email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.json({ success: false, message: "Email already registered" });

    const user = await User.create({ email, password });
    res.json({ success: true, user });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "User not found" });
    if (user.password !== password) return res.json({ success: false, message: "Wrong password" });
    res.json({ success: true, user });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// ======================================
// NODEMAILER
// ======================================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "wims8930@gmail.com",
    pass: "cyxrvsoyzqpywsuh"
  }
});

// ======================================
// HELPERS
// ======================================
const rand = (min, max, decimal = 0) => {
  const val = Math.random() * (max - min) + min;
  return decimal ? +val.toFixed(decimal) : Math.floor(val);
};

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// ======================================
// FORGOT PASSWORD (SEND OTP)
// ======================================
app.post("/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "Email not found" });

    const otp = generateOTP();
    const expiry = Date.now() + 5 * 60 * 1000; // 5 min

    user.otp = otp;
    user.otpExpiry = expiry;
    await user.save();

    try {
      await transporter.sendMail({
        from: "WIMS Support <wims8930@gmail.com>",
        to: email,
        subject: "WIMS Password Reset OTP",
        html: `<h2>Your OTP Code</h2><h1 style="color:#1e40af">${otp}</h1><p>Valid for 5 minutes.</p>`
      });
      console.log("✅ OTP sent successfully to", email);
      res.json({ success: true, message: "OTP sent to email" });
    } catch (mailErr) {
      console.log("❌ Error sending email:", mailErr);
      res.json({ success: false, message: "Error sending OTP", error: mailErr.message });
    }

  } catch (err) {
    console.log("❌ Forgot password error:", err);
    res.json({ success: false, message: "Server error", error: err.message });
  }
});

// ======================================
// VERIFY OTP
// ======================================
app.post("/auth/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.json({ success: false, message: "User not found" });
    if (user.otp !== otp) return res.json({ success: false, message: "Invalid OTP" });
    if (Date.now() > user.otpExpiry) return res.json({ success: false, message: "OTP expired" });

    res.json({ success: true, message: "OTP verified" });
  } catch (err) {
    console.log("Verify OTP Error:", err);
    res.json({ success: false, message: "Server error", error: err.message });
  }
});

// ======================================
// RESET PASSWORD
// ======================================
app.post("/auth/reset-password", async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) return res.json({ success: false, message: "User not found" });

    user.password = newPassword;
    user.otp = null;
    user.otpExpiry = null;

    await user.save();

    res.json({ success: true, message: "Password reset successful" });

  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

// ======================================
// ALERT AUTO-GENERATION
// ======================================
const alertCities = [
  "Ajmer","Alwar","Bikaner","Bharatpur","Jaipur","Jodhpur",
  "Kota","Udaipur","Sikar","Pali","Nagaur","Tonk"
];
const severities = ["Critical", "Warning", "Info"];
const alertAreas = ["North Zone", "South Zone", "East Wing", "West Wing"];
const alertTypes = ["Pump Failure", "Low Water Level", "Overflow", "High Temperature","Sensor Error","Motor Overheat"];

setInterval(async () => {
  try {
    await Alert.create({
      city: alertCities[rand(0, alertCities.length-1)],
      tankNumber: rand(1,5),
      area: alertAreas[rand(0, alertAreas.length-1)],
      message: alertTypes[rand(0, alertTypes.length-1)],
      severity: severities[rand(0, severities.length-1)],
      time: new Date(),
      acknowledged: false,
      temp: rand(20,45,1),
      pressure: rand(1,3,2),
      flow: rand(40,150),
      level: rand(20,100)
    });
  } catch (err) {
    console.log("Alert error:", err.message);
  }
}, 5000);
// GET /api/wims_auth/mergedscada
app.get("/api/wims_auth/mergedscada", async (req, res) => {
  try {
    const readings = await AssetCount.find();       // SCADA readings
    const districts = await ScadaDistrict.find();  // District metadata

    // Here, manually map readings to districts (if no linking field exists)
    // e.g., by order
    const merged = readings.map((r, i) => {
      const district = districts[i]?.district || "Unknown";
      const asset = districts[i] || {};
      return {
        ...r._doc,
        district,
        pumpStations: asset.totalPumpStations ?? "-",
        lccs: asset.totalLCCs ?? "-"
      };
    });

    res.json({ success: true, data: merged });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Error fetching SCADA data" });
  }
});

// ======================================
// UNIFIED REAL-TIME AUTO-UPDATER ENGINE
// ======================================

// LIST OF ALL DISTRICTS
const districts = [
  "Ajmer","Alwar","Banswara","Baran","Barmer","Bhilwara","Bikaner",
  "Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur",
  "Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu","Jodhpur",
  "Karauli","Kota","Nagaur","Pali","Rajsamand","Sikar","Sirohi",
  "Tonk","Udaipur"
];

// PLACES FOR DFU USAGE
const placesByDistrict = {
  Ajmer: ["Pushkar","Nasirabad","Kishangarh"],
  Alwar: ["Bala Quila","Neemrana","Sariska"],
  Jaipur: ["Amer","Pink City","Vidhyadhar Nagar"]
};


// ======================================
// 1) ALERTS — EVERY 5 SECONDS
// ======================================
setInterval(async () => {
  try {
    await Alert.create({
      city: districts[rand(0, districts.length-1)],
      tankNumber: rand(1,5),
      area: ["North","South","East","West"][rand(0,3)],
      message: ["Pump Failure","Low Water Level","Overflow","Sensor Error"][rand(0,3)],
      severity: ["Critical","Warning","Info"][rand(0,2)],
      time: new Date(),
      acknowledged: false,
      temp: rand(20,45,1),
      pressure: rand(1,3,2),
      flow: rand(40,150),
      level: rand(20,100)
    });
  } catch (err) {
    console.log("Alert updater error:", err.message);
  }
}, 5000);


// ======================================
// 2) DFU READINGS — EVERY 20 SECONDS
// ======================================
setInterval(async () => {
  try {
    for (const district of Object.keys(placesByDistrict)) {
      for (const place of placesByDistrict[district]) {
        await dfureading.findOneAndUpdate(
          { deviceId: `${district}-${place}` },
          {
            deviceId: `${district}-${place}`,
            district,
            place,
            temperature: rand(10,40,1),
            battery: rand(50,100),
            pressure: rand(1,3,2),
            flow: rand(5,15,2),
            level: rand(10,100),
            quality: rand(1,10),
            status: ["RUNNING","FAULT","STANDBY"][rand(0,2)]
          },
          { upsert: true }
        );
      }
    }
  } catch (err) {
    console.log("DFU updater error:", err.message);
  }
}, 20000);


// ======================================
// 3) RO READINGS — EVERY 20 SECONDS
// ======================================
setInterval(async () => {
  try {
    for (const district of districts) {
      await ROReading.findOneAndUpdate(
        { district },
        {
          district,
          flow: rand(150,250),
          pressure: rand(2,4,2),
          tds: rand(30,80),
          temp: rand(25,40,1),
          status: ["Running","Standby","Maintenance"][rand(0,2)]
        },
        { upsert: true }
      );
    }
  } catch (err) {
    console.log("RO updater error:", err.message);
  }
}, 20000);


// ======================================
// 4) SOLAR READINGS — EVERY 20 SECONDS
// ======================================
setInterval(async () => {
  try {
    for (const district of districts) {
      await SolarReading.findOneAndUpdate(
        { district },
        {
          district,
          solarPlant: `Solar Plant ${district}`,
          inverter: `Inverter ${district}`,
          generation: rand(400,1000),
          voltage: rand(350,420),
          temperature: rand(25,45),
          batteryLevel: rand(50,100)
        },
        { upsert: true }
      );
    }
  } catch (err) {
    console.log("Solar updater error:", err.message);
  }
}, 20000);


// ======================================
// 5) IOT READINGS — EVERY 20 SECONDS
// ======================================
setInterval(async () => {
  try {
    for (const district of districts) {
      await IoTReading.findOneAndUpdate(
        { district },
        {
          district,
          sensor1: rand(0,100),
          sensor2: rand(0,50),
          sensor3: rand(0,200),
          status: ["Active","Inactive","Maintenance"][rand(0,2)]
        },
        { upsert:true }
      );
    }
  } catch (err) {
    console.log("IoT updater error:", err.message);
  }
}, 20000);


// ======================================
// 6) SCADA READINGS — EVERY 20 SECONDS
// ======================================
setInterval(async () => {
  try {
    for (const district of districts) {
      await ScadaDistrict.findOneAndUpdate(
        { district },
        {
          district,
          flow: rand(100,300),
          pressure: rand(1,4,2),
          tankLevel: rand(20,100),
          chlorine: rand(0.2,1.5,2),
          pumpStatus: ["ON","OFF","FAULT"][rand(0,2)],
          timestamp: new Date()
        },
        { upsert:true }
      );
    }
  } catch (err) {
    console.log("SCADA updater error:", err.message);
  }
}, 20000);

// ======================================
// 7) WATERDATA — EVERY 1 MINUTE
// ======================================
setInterval(async () => {
  try {
    const allPoints = await WaterData.find();

    for (const wp of allPoints) {
      let updated = {};

      // Update only months
      const monthFields = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      monthFields.forEach(month => {
        const val = parseFloat(wp[month]) || 0;
        updated[month] = Math.max(0, val + rand(-2, 2, 1));
      });

      // ✅ Keep District and Panchayat safe
      updated.District = wp.District || "Unknown";
      updated.Panchayat = wp.Panchayat || "Unknown";

      // ✅ Keep Lat/Long safe
      updated.Lat = wp.Lat;
      updated.Long = wp.Long;

      await WaterData.findByIdAndUpdate(wp._id, updated);
    }
  } catch (err) {
    console.log("WaterData updater error:", err.message);
  }
}, 60000);

// ======================================
// 8) ANALYTICS — EVERY 1 MINUTE
// ======================================
setInterval(async () => {
  try {
    const today = new Date();

    for (const district of districts) {
      const progressSeries = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date();
        date.setDate(today.getDate() - i);
        return {
          date: date.toISOString().slice(0,10),
          connections: rand(20,100)
        };
      });

      await Analytics.updateOne(
        { district, month: today.getMonth()+1, year: today.getFullYear() },
        {
          $set: {
            district,
            month: today.getMonth()+1,
            year: today.getFullYear(),
            summary: {
              totalAssets: rand(100,500),
              activeAssets: rand(50,300),
              flow: rand(300,600),
              pressure: rand(1,5,2),
              alerts: rand(0,20)
            },
            progressSeries
          }
        },
        { upsert:true }
      );
    }
  } catch (err) {
    console.log("Analytics updater error:", err.message);
  }
}, 60000);
export const updateScada = async (req, res) => {
  try {
    const { district, avgFlow, avgPressure, tankLevel } = req.body;

    // 1️⃣ Find or create Asset for this district
    let asset = await Asset.findOne({ district });

    if (!asset) {
      asset = await Asset.create({
        district,
        flow: avgFlow,
        pressure: avgPressure,
        level: tankLevel,
      });
    }

    // 2️⃣ Update the Asset with real values
    await Asset.findByIdAndUpdate(asset._id, {
      flow: avgFlow,
      pressure: avgPressure,
      level: tankLevel,
      lastUpdated: new Date()
    });

    // 3️⃣ Update SCADA with assetId
    const updated = await ScadaDistrict.findOneAndUpdate(
      { district },
      {
        avgFlow,
        avgPressure,
        tankLevel,
        assetId: asset._id,
      },
      { new: true, upsert: true }
    );

    return res.json(updated);

  } catch (err) {
    console.error("SCADA Update Error:", err);
    res.status(500).json({ error: "Update failed" });
  }
};
// ======================================
// SERVER START
// ======================================
const PORT = 4000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
