import React, { useState, useEffect, useRef } from "react";
import "../styles/alerts.css";

export default function AlertsDashboard() {
  const [alerts, setAlerts] = useState([]);
  const [displayedAlerts, setDisplayedAlerts] = useState([]);
  const [beep, setBeep] = useState(true);
  const [processing, setProcessing] = useState(false);

  const beepRef = useRef(beep);
  const audioRef = useRef(null);

  // Keep beepRef updated
  useEffect(() => {
    beepRef.current = beep;
  }, [beep]);

  // Create audio once
  useEffect(() => {
    audioRef.current = new Audio(
      "https://actions.google.com/sounds/v1/alarms/beep_short.ogg"
    );
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await fetch("http://localhost:4000/api/alerts");
      const result = await res.json();
      if (result.success) {
        setAlerts(result.data);
      }
    } catch (err) {
      console.error("Error fetching alerts:", err);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const acknowledgeAlert = async (alert) => {
    try {
      await fetch(`http://localhost:4000/api/alerts/ack/${alert._id}`, {
        method: "POST",
      });

      // Play beep if enabled
      if (beepRef.current && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }

      setDisplayedAlerts((prev) =>
        alert.severity === "Critical"
          ? [alert, ...prev]
          : [...prev, alert]
      );
    } catch (err) {
      console.error(err);
    }
  };

  const startSequentialAck = () => {
    if (processing) return;
    setProcessing(true);

    const queue = alerts.filter((a) => !a.acknowledged);
    let index = 0;

    const showNext = async () => {
      if (index >= queue.length) {
        setProcessing(false);
        return;
      }

      await acknowledgeAlert(queue[index]);
      index++;

      setTimeout(showNext, 2000);
    };

    showNext();
  };

  return (
    <div className="alert-container">
      <h1>Alerts</h1>

      <div className="alert-controls">
        <button
          className="alert-btn"
          onClick={() => setBeep((prev) => !prev)}
        >
          {beep ? "🔔 Beep ON" : "🔕 Beep OFF"}
        </button>

        <button
          className="alert-btn"
          onClick={startSequentialAck}
          disabled={processing}
        >
          🚨 Start Alerts
        </button>
      </div>

      <table className="alert-table">
        <thead>
          <tr>
            <th>City</th>
            <th>Area</th>
            <th>Tank</th>
            <th>Message</th>
            <th>Severity</th>
            <th>Time</th>
            <th>Temp</th>
            <th>Pressure</th>
            <th>Flow</th>
            <th>Level</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {displayedAlerts.length === 0 ? (
            <tr>
              <td colSpan="11" style={{ textAlign: "center" }}>
                No alerts — click Start Alerts
              </td>
            </tr>
          ) : (
            displayedAlerts.map((a) => (
              <tr key={a._id}>
                <td>{a.city}</td>
                <td>{a.area}</td>
                <td>{a.tankNumber}</td>
                <td>{a.message}</td>
                <td className={`sev ${a.severity.toLowerCase()}`}>
                  {a.severity}
                </td>
                <td>{new Date(a.time).toLocaleString()}</td>
                <td>{a.temp}</td>
                <td>{a.pressure}</td>
                <td>{a.flow}</td>
                <td>{a.level}</td>
                <td>✅ Acked</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
