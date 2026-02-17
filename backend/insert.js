import mongoose from "mongoose";

// 1️⃣ Schema for water/monthly data
const waterDataSchema = new mongoose.Schema({
  District: { type: String, required: true },
  Panchayat: { type: String, default: "NaN" },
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

// Use 'WaterData' collection
const WaterData = mongoose.model("WaterData", waterDataSchema);

// 2️⃣ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/wims_auth")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

// 3️⃣ District list
const districts = [
  "Ajmer","Alwar","Banswara","Baran","Barmer","Bharatpur","Bhilwara",
  "Bikaner","Bundi","Chittorgarh","Churu","Dausa","Dholpur","Dungarpur",
  "Hanumangarh","Jaipur","Jaisalmer","Jalore","Jhalawar","Jhunjhunu",
  "Jodhpur","Karauli","Kota","Nagaur","Pali","Pratapgarh","Rajsamand",
  "Sawai Madhopur","Sikar","Sirohi","Tonk","Udaipur"
];

// Function to generate random monthly data
function randomMonthValues() {
  return {
    Jan: +(Math.random() * 50).toFixed(1),
    Feb: +(Math.random() * 50).toFixed(1),
    Mar: +(Math.random() * 50).toFixed(1),
    Apr: +(Math.random() * 50).toFixed(1),
    May: +(Math.random() * 50).toFixed(1),
    Jun: +(Math.random() * 50).toFixed(1),
    Jul: +(Math.random() * 50).toFixed(1),
    Aug: +(Math.random() * 50).toFixed(1),
    Sep: +(Math.random() * 50).toFixed(1),
    Oct: +(Math.random() * 50).toFixed(1),
    Nov: +(Math.random() * 50).toFixed(1),
    Dec: +(Math.random() * 50).toFixed(1),
  };
}

// 4️⃣ Generate multiple entries per district
const allData = [];

districts.forEach(district => {
  for (let i = 1; i <= 5; i++) { // 5 entries per district
    allData.push({
      District: district,
      Panchayat: `Panchayat-${i}`,
      Lat: +(25 + Math.random() * 5).toFixed(6),
      Long: +(70 + Math.random() * 6).toFixed(6),
      ...randomMonthValues()
    });
  }
});

// 5️⃣ Insert data into MongoDB
async function insertWaterData() {
  try {
    await WaterData.insertMany(allData);
    console.log("All water monthly data inserted successfully!");
    mongoose.connection.close();
  } catch (err) {
    console.error("Error inserting water data:", err);
  }
}

insertWaterData();
