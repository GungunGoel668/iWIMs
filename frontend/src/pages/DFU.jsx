import React, { useState, useEffect } from "react";
import "../styles/dfu.css";
import { Droplet, Gauge, Thermometer, Star } from "lucide-react";

// Cities and Places
const cityPlaces = {
  Ajmer: ["Pushkar", "Nasirabad", "Kishangarh"],
  Alwar: ["Bala Quila", "Neemrana", "Sariska"],
  Baran: ["Chhoti Sadri", "Mangrol", "Atru"],
  Barmer: ["Balotra", "Siwana", "Sheo"],
  Bharatpur: ["Deeg", "Weir", "Nagar"],
  Bhilwara: ["Asind", "Raipur", "Mandal"],
  Bikaner: ["Nokha", "Kolayat", "Deshnok"],
  Bundi: ["Nainwa", "Keshoraipatan", "Chawand"],
  Chittorgarh: ["Bari", "Kapasan", "Gulabpura"],
  Churu: ["Taranagar", "Rajgarh", "Sardarshahar"],
  Dausa: ["Lalsot", "Baswa", "Mahwa"],
  Dungarpur: ["Aspur", "Sagwara", "Simalwara"],
  Hanumangarh: ["Nohar", "Pilibanga", "Rawatsar"],
  Jaipur: ["Amer", "Pink City", "Vidhyadhar Nagar"],
  Jaisalmer: ["Jaisalmer Fort", "Pokhran", "Ramgarh"],
  Jalore: ["Bhinmal", "Sanchore", "Ahore"],
  Jhalawar: ["Pirawa", "Kota Road", "Kumar"],
  Jhunjhunu: ["Nawalgarh", "Alsisar", "Mandawa"],
  Jodhpur: ["Mehrangarh Fort", "Clock Tower", "Sardar Market"],
  Karauli: ["Hindaun", "Suroth", "Karauli Town"],
  Kota: ["Ratangarh", "Ladpura", "Kota City"],
  Nagaur: ["Merta", "Didwana", "Nagaur City"],
  Pali: ["Rani", "Marwar Junction", "Sumerpur"],
  Pratapgarh: ["Chhoti Sadri", "Dhariawad", "Pratapgarh City"],
  Rajsamand: ["Kumbhalgarh", "Amet", "Rajsamand City"],
  SawaiMadhopur: ["Gangapur", "Bamanwas", "Sawai Madhopur"],
  Sikar: ["Laxmangarh", "Fatehpur", "Sikar City"],
  Sirohi: ["Mount Abu", "Sheoganj", "Sirohi City"],
  Tonk: ["Malpura", "Deoli", "Tonk City"],
  Udaipur: ["City Palace", "Fateh Sagar Lake", "Udaipur Railway Station"],
};

const cities = Object.keys(cityPlaces);
const months = [
  "January","February","March","April","May","June","July","August",
  "September","October","November","December"
];
const years = Array.from({length: 26}, (_, i) => (2000 + i).toString());
const quarters = ["Q1","Q2","Q3","Q4"];

export default function DFU() {
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedPlace, setSelectedPlace] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedQuarter, setSelectedQuarter] = useState("");
  const [showData, setShowData] = useState(false);
  const [targetData, setTargetData] = useState({ flow:0, pressure:0, level:0, quality:0 });
  const [animatedData, setAnimatedData] = useState({ flow:0, pressure:0, level:0, quality:0 });

  const placesToShow = selectedCity ? cityPlaces[selectedCity] : [];

  const handleShowData = async () => {
    if (!selectedCity || !selectedPlace || !selectedMonth || !selectedYear || !selectedQuarter) {
      alert("Select all fields");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/dfu/get", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: selectedCity,
          place: selectedPlace,
          month: selectedMonth,
          year: Number(selectedYear), // ✅ important!
          quarter: selectedQuarter,
        }),
      });

      const result = await res.json();

      if (!result.success || !result.data) {
        alert("No data found for this selection");
        return;
      }

      setTargetData({
        flow: result.data.flow || 0,
        pressure: result.data.pressure || 0,
        level: result.data.level || 0,
        quality: result.data.quality || 0,
      });

      setAnimatedData({ flow: 0, pressure: 0, level: 0, quality: 0 });
      setShowData(true);
    } catch (err) {
      console.error("Error fetching DFU data:", err);
    }
  };

  useEffect(() => {
    if (!showData) return;
    const interval = setInterval(() => {
      setAnimatedData(prev => {
        const newData = { ...prev };
        Object.keys(prev).forEach(key => {
          if (prev[key] < targetData[key]) newData[key] += 1;
        });
        return newData;
      });
    }, 20);
    return () => clearInterval(interval);
  }, [showData, targetData]);

  const getScale = (value, type) => {
    if (type !== "quality") {
      if (value < 25) return "Weak";
      if (value < 50) return "OK";
      if (value < 75) return "Pure";
      return "Good";
    } else {
      if (value < 3) return "Weak";
      if (value < 6) return "OK";
      if (value < 8) return "Pure";
      return "Good";
    }
  };

  const typeIcons = {
    flow: <Droplet color="#38bdf8" size={20} />,
    pressure: <Gauge color="#fbbf24" size={20} />,
    level: <Thermometer color="#ef4444" size={20} />,
    quality: <Star color="#a3e635" size={20} />,
  };

  return (
    <div className="dfu-container">
      <h1>DFU</h1>

      {/* Dropdowns */}
      <div className="dropdowns">
        <label>City:
          <select value={selectedCity} onChange={e => { setSelectedCity(e.target.value); setSelectedPlace(""); setShowData(false); }}>
            <option value="">Select City</option>
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>

        <label>Place:
          <select value={selectedPlace} onChange={e => { setSelectedPlace(e.target.value); setShowData(false); }}>
            <option value="">Select Place</option>
            {placesToShow.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>

        <label>Month:
          <select value={selectedMonth} onChange={e => { setSelectedMonth(e.target.value); setShowData(false); }}>
            <option value="">Select Month</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>

        <label>Year:
          <select value={selectedYear} onChange={e => { setSelectedYear(e.target.value); setShowData(false); }}>
            <option value="">Select Year</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>

        <label>Quarter:
          <select value={selectedQuarter} onChange={e => { setSelectedQuarter(e.target.value); setShowData(false); }}>
            <option value="">Select Quarter</option>
            {quarters.map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </label>

        <button className="show-btn" onClick={handleShowData}>Show Data</button>
      </div>

      {/* Display Data */}
      {showData && (
        <div className="details-container scale-up">
          <h3>{selectedPlace} – {selectedMonth} {selectedYear} ({selectedQuarter})</h3>
          <div className="tanks-inline">
            {["flow","pressure","level","quality"].map(type => (
              <div className="tank" key={type}>
                <h4>{typeIcons[type]} {type.toUpperCase()}</h4>
                <div className="tank-body">
                  <div className={`water ${type}`} style={{ height: type==="level"? `${animatedData[type]*2}%` : `${animatedData[type]}%` }}></div>
                </div>
                <span>{animatedData[type]} {type==="flow"?"m³/s":type==="pressure"?"PSI":type==="level"?"m":"mg/L"}</span>
                <span className={`scale scale-${getScale(animatedData[type], type).toLowerCase()}`}>
                  {getScale(animatedData[type], type)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
