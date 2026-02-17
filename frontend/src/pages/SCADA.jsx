import { useState, useEffect } from "react";
import "../styles/scada.css";
import {
  MapPin,
  Factory,
  Power,
  Cog,
  Droplets,
  Gauge,
  Play,
  StopCircle,
  Search
} from "lucide-react";

function SCADA() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [backendData, setBackendData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:4000/api/scada")
      .then((res) => res.json())
      .then((result) => {
        console.log("BACKEND RESPONSE:", result);
        if (result.success) setBackendData(result.data);
      })
      .catch((err) => console.log("Fetch Error:", err));
  }, []);

  const filtered = backendData.filter((d) =>
    d.district.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="scada-container">
      <h1 className="title">SCADA</h1>

      {/* Search */}
      <div className="ro-search-bar">
        <div className="ro-search-box">
          <Search className="ro-search-icon" />
          <input
            type="text"
            placeholder="Search District..."
            className="ro-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* District Screens */}
      <div className="screen-grid">
        {filtered.map((item) => (
          <div
            key={item.district}
            className="screen"
            onClick={() => setSelected(item)}
          >
            <div className="monitor-frame">
              <img src={`/assets/${item.district.toLowerCase()}.jpg`} />
            </div>
            <h3>{item.district}</h3>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selected && (
  <div className="modal-overlay" onClick={() => setSelected(null)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      {/* Close button */}
      <button className="close-btn" onClick={() => setSelected(null)}>✕</button>

      {/* District Name */}
      <h2><MapPin color="#60a5fa" size={22} /> {selected.district}</h2>

      {/* District Image */}
      <div className="modal-img">
        <img
          src={`/assets/${selected.district.toLowerCase()}.jpg`}
          alt={selected.district}
        />
      </div>

      {/* SCADA Data */}
      <div className="asset-details">
        <p><Factory size={18} /><strong>Pump Stations:</strong> {selected.pumpStations}</p>
        <p><Power size={18} /><strong>LCCs:</strong> {selected.lccs}</p>
        <p><Cog size={18} /><strong>Active Pumps:</strong> {selected.activePumps}</p>
        <p><StopCircle size={18} /><strong>Fault Pumps:</strong> {selected.faultPumps}</p>

        <p><Gauge size={18} /><strong>Avg Pressure:</strong> {selected.avgPressure} bar</p>
        <p><Droplets size={18} /><strong>Avg Flow:</strong> {selected.avgFlow} m³/hr</p>
        {/* <p><Gauge size={18} /><strong>Tank Level:</strong> {selected.tankLevel}%</p> */}

        {/* <p>
          {selected.commStatus === "OK" ? (
            <Play size={18} color="#22c55e" />
          ) : (
            <StopCircle size={18} color="#ef4444" />
          )}
          <strong>Communication:</strong> {selected.commStatus}
        </p> */}
      </div>
    </div>
  </div>
)}

    </div>
  );
}

export default SCADA;
