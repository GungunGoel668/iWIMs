// frontend/components/ROAllCities.js
import React, { useState, useEffect } from "react";
import "../styles/ro.css";
import {
  FaTint,
  FaTachometerAlt,
  FaTemperatureHigh,
  FaPowerOff,
  FaBell,
  FaSearch,
} from "react-icons/fa";

export default function ROAllCities() {
  const [roData, setRoData] = useState([]);
  const [search, setSearch] = useState("");

  // Fetch RO data from backend
  const fetchROData = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/ro");
      const result = await res.json();
      if (result.success) setRoData(result.data);
    } catch (err) {
      console.error("Error fetching RO data:", err);
    }
  };

  useEffect(() => {
    fetchROData(); // initial fetch
    const interval = setInterval(fetchROData, 5000); // auto-update every 5s
    return () => clearInterval(interval);
  }, []);

  // Filter only if search is not empty
  const displayedCities = search
    ? roData.filter((item) =>
        item.district.toLowerCase().includes(search.toLowerCase())
      )
    : roData;

  return (
    <div className="ro-all-container">
      <h1 className="ro-title">RO Plant</h1>

      {/* Search Box */}
      <div className="ro-search-box">
        <FaSearch className="ro-search-icon" />
        <input
          type="text"
          placeholder="Search district..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ro-search-input"
        />
      </div>

      {/* RO Data Grid */}
      <div className="ro-grid">
        {displayedCities.map((item, index) => (
          <div className="ro-city-card" key={index}>
            <h2 className="ro-city-name">📍 {item.district}</h2>
            <div className="ro-metrics">
              <div className="ro-metric">
                <FaTint className="ro-icon" />
                <span>Flow:</span> <b>{item.flow} L/min</b>
              </div>
              <div className="ro-metric">
                <FaTachometerAlt className="ro-icon" />
                <span>Pressure:</span> <b>{item.pressure} bar</b>
              </div>
              <div className="ro-metric">
                <FaBell className="ro-icon" />
                <span>TDS:</span> <b>{item.tds} ppm</b>
              </div>
              <div className="ro-metric">
                <FaTemperatureHigh className="ro-icon" />
                <span>Temp:</span> <b>{item.temp} °C</b>
              </div>
              <div
                className={`ro-metric status ${
                  item.status === "Running"
                    ? "running"
                    : item.status === "Standby"
                    ? "standby"
                    : "maintenance"
                }`}
              >
                <FaPowerOff className="ro-icon" />
                <span>Status:</span> <b>{item.status}</b>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
