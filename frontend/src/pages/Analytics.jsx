import React, { useState, useEffect, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend
} from "recharts";
import "../styles/analytics.css";

// ---------------- Summary Metric ----------------
function SummaryMetric({ title, value }) {
  return (
    <div className="card summary-metric">
      <div className="metric-value">{value?.toLocaleString("en-IN") || 0}</div>
      <div className="metric-title">{title}</div>
    </div>
  );
}

// ---------------- Analytics Component ----------------
export default function Analytics() {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrictId, setSelectedDistrictId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch analytics from backend
  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch("http://localhost:4000/api/analytics");
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        setDistricts(data);
        if (data.length && !selectedDistrictId) setSelectedDistrictId(data[0].id);
      } catch (err) {
        console.error("Error fetching analytics:", err.message);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const selectedDistrict = useMemo(() => {
    return districts.find(d => d.id === selectedDistrictId) || {
      summary: {},
      systemStatus: {},
      progressSeries: [],
    };
  }, [districts, selectedDistrictId]);

  const districtConnections = useMemo(() => {
    return districts.map(d => ({
      district: d.name,
      total: d.summary?.totalAssets || 0,
      active: d.summary?.activeAssets || 0
    }));
  }, [districts]);

  if (loading) return <div className="analytics-root">Loading analytics...</div>;
  if (error) return <div className="analytics-root">Error: {error}</div>;

  return (
    <div className="analytics-root">
      <header className="analytics-header">
        <h2>Analytics</h2>
        <div>
          Selected District: <strong>{selectedDistrict.name}</strong>
        </div>
        <div style={{ marginTop: 10 }}>
          <select value={selectedDistrictId} onChange={e => setSelectedDistrictId(e.target.value)}>
            {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      </header>

      {/* ---------------- Summary Metrics ---------------- */}
      <section className="summary-section">
        <SummaryMetric title="Total Assets" value={selectedDistrict.summary?.totalAssets} />
        <SummaryMetric title="Active Assets" value={selectedDistrict.summary?.activeAssets} />
        <SummaryMetric title="Flow (KL/day)" value={selectedDistrict.summary?.flow} />
        <SummaryMetric title="Pressure (bar)" value={selectedDistrict.summary?.pressure} />
        {selectedDistrict.summary?.certified !== undefined && (
          <SummaryMetric title="Certified" value={selectedDistrict.summary?.certified} />
        )}
      </section>

      {/* ---------------- System Status ---------------- */}
      <section className="summary-section">
        <SummaryMetric title="Districts" value={selectedDistrict.systemStatus?.districts} />
        <SummaryMetric title="Stations" value={selectedDistrict.systemStatus?.stations} />
        <SummaryMetric title="Assets" value={selectedDistrict.systemStatus?.assets} />
        <SummaryMetric title="Alerts" value={selectedDistrict.systemStatus?.alerts} />
        <SummaryMetric title="Blocks" value={selectedDistrict.systemStatus?.blocks} />
      </section>

      {/* ---------------- Line Chart ---------------- */}
      <section className="analytics-charts">
        <div className="card chart-card">
          <div className="chart-title">Daily Tap Water Connections</div>
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={selectedDistrict.progressSeries || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" label={{ value: "Date", position: "insideBottomRight", offset: -5 }} />
                <YAxis label={{ value: "Connections (HHs)", angle: -90, position: "insideLeft" }} />
                <Tooltip />
                <Line type="monotone" dataKey="connections" stroke="#06b6d4" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ---------------- Bar Chart ---------------- */}
        <div className="card chart-card">
          <div className="chart-title">District-wise Active vs Total Assets</div>
          <div style={{ width: "100%", height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={districtConnections} margin={{ top: 10, right: 10, left: 50, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="district" angle={-45} textAnchor="end" label={{ value: "Districts", position: "insideBottomRight", offset: 0 }} />
                <YAxis label={{ value: "HHs", angle: -90, position: "insideLeft" }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="active" name="Active Assets" fill="#14b8a6">
                  {districtConnections.map((entry, idx) => (
                    <Cell key={idx} fill={entry.district === selectedDistrict.name ? "#0f766e" : "#14b8a6"} />
                  ))}
                </Bar>
                <Bar dataKey="total" name="Total Assets" fill="#cbd5e1" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
