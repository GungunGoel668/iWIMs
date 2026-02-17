import { useState, useEffect } from "react";
import "../styles/solar.css";
import {
  Sun,
  Zap,
  Thermometer,
  Gauge,
  Battery,
  Power,
  MapPin,
  Play,
  StopCircle,
} from "lucide-react";

// Frontend district list
const ALL_DISTRICTS = [
  "Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara",
  "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur",
  "Hanumangarh", "Jaipur", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu",
  "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh", "Rajsamand",
  "Sawai Madhopur", "Sikar", "Sirohi", "Tonk", "Udaipur"
];

function Solar() {
  const [backendData, setBackendData] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch backend data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/solar");
        const result = await res.json();
        console.log("BACKEND DATA:", result.data); // Check here
        if (result.success) setBackendData(result.data);
      } catch (err) {
        console.error("Error fetching solar data:", err);
      }
    };
    fetchData();
  }, []);

  // Filter districts for search
  const filteredDistricts = ALL_DISTRICTS.filter(d =>
    d.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Find backend data for selected district
  const selectedData = backendData.find(
    d => d.district.toLowerCase().trim() === selectedDistrict?.toLowerCase().trim()
  );

  return (
    <div className="solar-container">
      <h1 className="solar-title">Solar Plant</h1>
      <p className="solar-subtitle">Click on a district to view solar plant details</p>

      <input
        type="text"
        placeholder="Search district..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="solar-search"
      />

      <div className="solar-grid">
        {filteredDistricts.map((district) => (
          <div
            key={district}
            className="solar-card"
            onClick={() => setSelectedDistrict(district)}
          >
            <div className="solar-image">
              <img
                src={`/assets/${district.toLowerCase()}.jpg`}
                alt={district}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/assets/placeholder.jpg";
                }}
              />
            </div>
            <h3>{district}</h3>
          </div>
        ))}
      </div>

      {selectedDistrict && (
        <div className="modal-overlay" onClick={() => setSelectedDistrict(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedDistrict(null)}>✕</button>
            <h2><MapPin color="#facc15" size={22}/> {selectedDistrict}</h2>

            <div className="modal-img">
              <img
                src={`/assets/${selectedDistrict.toLowerCase()}.jpg`}
                alt={selectedDistrict}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/assets/placeholder.jpg";
                }}
              />
            </div>

            {selectedData ? (
              <div className="asset-details">
                <p><Sun size={18}/> <strong>Solar Plant:</strong> {selectedData.solarPlant}</p>
                <p><Zap size={18}/> <strong>Inverter:</strong> {selectedData.inverter}</p>
                <p><Power size={18}/> <strong>Generation:</strong> {selectedData.generation} kWh</p>
                <p><Gauge size={18}/> <strong>Voltage:</strong> {selectedData.voltage} V</p>
                <p><Thermometer size={18}/> <strong>Temperature:</strong> {selectedData.temperature} °C</p>
                <p><Battery size={18}/> <strong>Battery Level:</strong> {selectedData.batteryLevel}%</p>
                <p>
                  {selectedData.status === "Active" ? (
                    <Play size={18} color="#22c55e"/>
                  ) : (
                    <StopCircle size={18} color="#ef4444"/>
                  )} <strong>Status:</strong> {selectedData.status}
                </p>
              </div>
            ) : (
              <p style={{color:"#f0f0f0", marginTop:"20px"}}>
                No data available for this district.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Solar;
