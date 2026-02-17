import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import Chart from "chart.js/auto";
import "../styles/gis.css";

export default function WaterMap() {
  const mapRef = useRef(null);
  const clusterGroupRef = useRef(L.markerClusterGroup());
  const heatLayerRef = useRef(null);

  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [panchayats, setPanchayats] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState("All");
  const [selectedPanchayat, setSelectedPanchayat] = useState("All");
  const [monthIndex, setMonthIndex] = useState(0);
  const [heatEnabled, setHeatEnabled] = useState(false);
  const [isDark, setIsDark] = useState(false);

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // Initialize Map
  useEffect(() => {
    const map = L.map("map").setView([26.9, 75.8], 7);
    mapRef.current = map;

    const light = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png");
    light.addTo(map);

    const dark = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png");

    mapRef.current._lightTile = light;
    mapRef.current._darkTile = dark;

    return () => map.remove();
  }, []);

  // Fetch data from backend
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("http://localhost:4000/water/all");
        const rows = await res.json();

        const cleaned = rows.filter(r => r.Lat && r.Long);

        setData(cleaned);
        setFilteredData(cleaned);

        const districtList = [...new Set(cleaned.map(r => r.District))].sort();
        setDistricts(districtList);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      }
    }
    loadData();
  }, []);

  // Update Panchayats when district changes
  useEffect(() => {
    const filtered = selectedDistrict === "All" 
      ? data 
      : data.filter(d => d.District === selectedDistrict);
    const panchayatList = [...new Set(filtered.map(d => d.Panchayat))].sort();
    setPanchayats(panchayatList);
  }, [selectedDistrict, data]);

  // Update map markers
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    clusterGroup.clearLayers();
    map.removeLayer(clusterGroup);
    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }

    const filtered = data.filter(d =>
      (selectedDistrict === "All" || d.District === selectedDistrict) &&
      (selectedPanchayat === "All" || d.Panchayat === selectedPanchayat)
    );

    setFilteredData(filtered);
    const heatData = [];

    filtered.forEach(d => {
      const lat = parseFloat(d.Lat);
      const lon = parseFloat(d.Long);
      const val = parseFloat(d[monthNames[monthIndex]]);
      if (isNaN(lat) || isNaN(lon) || isNaN(val)) return;

      const marker = L.circleMarker([lat, lon], {
        radius: 6,
        fillColor: getColor(val),
        color: "#000",
        weight: 1,
        fillOpacity: 0.8
      });

      const chartId = `chart-${lat.toFixed(4)}-${lon.toFixed(4)}`;
      marker.bindPopup(`
        <b>District:</b> ${d.District}<br>
        <b>Panchayat:</b> ${d.Panchayat}<br>
        <b>${monthNames[monthIndex]}:</b> ${val} m<br>
        <canvas id="${chartId}" width="250" height="120"></canvas>
      `);

      marker.on("popupopen", () => {
        new Chart(document.getElementById(chartId), {
          type: "bar",
          data: {
            labels: monthNames,
            datasets: [{
              label: "Water Level (m)",
              data: monthNames.map(m => parseFloat(d[m])),
              backgroundColor: "#74b9ff"
            }]
          },
          options: {
            responsive: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
          }
        });
      });

      clusterGroup.addLayer(marker);
      heatData.push([lat, lon, val / 100]);
    });

    map.addLayer(clusterGroup);

    if (heatEnabled) {
      const heat = L.heatLayer(heatData, { radius: 25, blur: 15 });
      heatLayerRef.current = heat;
      map.addLayer(heat);
    }
  }, [data, selectedDistrict, selectedPanchayat, monthIndex, heatEnabled]);

  // Dark mode toggle
  const toggleDarkMode = () => {
    const map = mapRef.current;
    setIsDark(prev => {
      const next = !prev;
      document.body.classList.toggle("dark", next);
      if (next) {
        map.removeLayer(map._lightTile);
        map._darkTile.addTo(map);
      } else {
        map.removeLayer(map._darkTile);
        map._lightTile.addTo(map);
      }
      return next;
    });
  };

  // CSV download
  const downloadCSV = () => {
    if (!filteredData.length) return alert("No data to export.");
    const header = Object.keys(filteredData[0]);
    const rows = filteredData.map(row => header.map(h => row[h]));
    const csv = [header, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Filtered_Water_Data.csv";
    a.click();
  };

  return (
    <div>
      <h3>Water Level Map</h3>
      <div id="controls" class="control">
        <label>District:</label>
        <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)}>
          <option value="All">All</option>
          {districts.map(d => <option key={d}>{d}</option>)}
        </select>

        <label>Panchayat:</label>
        <select value={selectedPanchayat} onChange={e => setSelectedPanchayat(e.target.value)}>
          <option value="All">All</option>
          {panchayats.map(p => <option key={p}>{p}</option>)}
        </select>

        <label>Month:</label>
        <input type="range" min="1" max="12" value={monthIndex + 1} onChange={e => setMonthIndex(Number(e.target.value) - 1)} />
        <span id="monthLabel">{monthNames[monthIndex]}</span>

        <button onClick={downloadCSV}>⬇️ Download CSV</button>
      </div>

      <div id="topRight">
        <label>
          <input type="checkbox" checked={heatEnabled} onChange={e => setHeatEnabled(e.target.checked)} /> 🔥 Heatmap
        </label>
        <button id="darkToggle" onClick={toggleDarkMode}>
          {isDark ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </div>

      <div id="map" style={{ height: "82vh" }}></div>
    </div>
  );
}

function getColor(val) {
  return val <= 10 ? "#00b894" :
         val <= 20 ? "#00cec9" :
         val <= 30 ? "#0984e3" :
         val <= 40 ? "#6c5ce7" :
         val <= 50 ? "#a29bfe" :
         val <= 60 ? "#ffeaa7" :
         val <= 70 ? "#fab1a0" :
         val <= 80 ? "#ff7675" :
         val <= 90 ? "#e17055" : "#d63031";
}
