import { useState, useEffect } from "react";
import "../styles/reports.css";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [assetFilter, setAssetFilter] = useState("All");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [flowMin, setFlowMin] = useState("");
  const [flowMax, setFlowMax] = useState("");
  const [pressureMin, setPressureMin] = useState("");
  const [pressureMax, setPressureMax] = useState("");

  useEffect(() => {
    fetch("http://localhost:4000/api/reports")
      .then(res => res.json())
      .then(data => {
        if (data.success) setReports(data.data);
        else console.log("API returned error:", data.message);
      })
      .catch(err => console.log("Fetch error:", err));
  }, []);

  const districts = [...new Set(reports.map(r => r.district))];

  const dropdownStyle = {
    backgroundColor: "#1f2937",
    color: "#ffffff",
    border: "1px solid #374151",
    padding: "10px 15px",
    borderRadius: "6px",
    marginRight: "10px",
    minWidth: "150px",
    fontSize: "1rem"
  };

  const inputStyle = { ...dropdownStyle, width: "120px" };

  const filteredReports = reports.filter(r => {
    const matchesSearch = r.district.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAsset = assetFilter === "All" || r.assetType === assetFilter;
    const matchesDistrict = selectedDistrict ? r.district === selectedDistrict : true;
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const matchesFlow =
      (!flowMin || r.flow >= parseFloat(flowMin)) &&
      (!flowMax || r.flow <= parseFloat(flowMax));
    const matchesPressure =
      (!pressureMin || r.pressure >= parseFloat(pressureMin)) &&
      (!pressureMax || r.pressure <= parseFloat(pressureMax));

    return matchesSearch && matchesAsset && matchesDistrict && matchesStatus && matchesFlow && matchesPressure;
  });

  // Summary Calculations
  const totalRunning = filteredReports.filter(r => r.status === "Running").length;
  const totalStopped = filteredReports.filter(r => r.status === "Stopped").length;
  const totalFlow = filteredReports.reduce((sum, r) => sum + parseFloat(r.flow || 0), 0);
  const totalPressure = filteredReports.reduce((sum, r) => sum + parseFloat(r.pressure || 0), 0);

  return (
    <div className="reports-table-page">
      <h2>Reports</h2>

      {/* Four Summary Boxes */}
      <div className="summary-boxes">
        <div className="summary-box" >
          <h3>Running Stations</h3>
          <p>{totalRunning}</p>
        </div>
        <div className="summary-box">
          <h3>Stopped Stations</h3>
          <p>{totalStopped}</p>
        </div>
        <div className="summary-box">
          <h3>Total Flow</h3>
          <p>{totalFlow} m³/hr</p>
        </div>
        <div className="summary-box">
          <h3>Total Pressure</h3>
          <p>{totalPressure} bar</p>
        </div>
      </div>

      {/* Filters */}
      <div className="filters" style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
        <input
          type="text"
          placeholder="Search by district..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          style={dropdownStyle}
        />
        <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} style={dropdownStyle}>
          <option value="">All Districts</option>
          {districts.map((d, i) => (
            <option key={i} value={d}>{d}</option>
          ))}
        </select>
        <select value={assetFilter} onChange={e => setAssetFilter(e.target.value)} style={dropdownStyle}>
          <option value="All">Asset Types</option>
          <option value="Pump">Pump</option>
          <option value="Valve">Valve</option>
        </select>
        <input type="number" placeholder="Flow Min" value={flowMin} onChange={e => setFlowMin(e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Flow Max" value={flowMax} onChange={e => setFlowMax(e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Pressure Min" value={pressureMin} onChange={e => setPressureMin(e.target.value)} style={inputStyle} />
        <input type="number" placeholder="Pressure Max" value={pressureMax} onChange={e => setPressureMax(e.target.value)} style={inputStyle} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={dropdownStyle}>
          <option value="All">All Status</option>
          <option value="Running">Running</option>
          <option value="Stopped">Stopped</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>District</th>
              <th>Station</th>
              <th>LCC</th>
              <th>Asset Type</th>
              <th>Flow (m³/hr)</th>
              <th>Pressure (bar)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>No reports found</td>
              </tr>
            ) : (
              filteredReports.map((r, i) => (
                <tr key={i} className={r.status === "Running" ? "running" : "stopped"}>
                  <td>{r.district}</td>
                  <td>{r.station}</td>
                  <td>{r.lcc}</td>
                  <td>{r.assetType}</td>
                  <td>{r.flow}</td>
                  <td>{r.pressure}</td>
                  <td>{r.status}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
