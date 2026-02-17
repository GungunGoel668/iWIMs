import React, { useState, useEffect } from "react";
import "../styles/iot.css";

export default function IoTMonitoring() {
  const [cityData, setCityData] = useState([]);
  const [logs, setLogs] = useState([]);
  const [selectedCity, setSelectedCity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:4000/api/iot"); // Make sure backend is running
        const result = await res.json();
        console.log("IoT Data Fetched:", result);

        if (result.success) {
          // Group by city
          const grouped = result.data.reduce((acc, device) => {
            if (!acc[device.city]) acc[device.city] = [];
            acc[device.city].push(device);
            return acc;
          }, {});
          const cityArray = Object.keys(grouped).map((city) => ({
            name: city,
            devices: grouped[city],
          }));
          setCityData(cityArray);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    };

    fetchData();

    // Optional: poll backend every 10 sec
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Toggle device status
  const toggleStatus = async (cityName, deviceId) => {
    setCityData((prev) =>
      prev.map((city) =>
        city.name === cityName
          ? {
              ...city,
              devices: city.devices.map((d) =>
                d.deviceId === deviceId
                  ? { ...d, status: !d.status }
                  : d
              ),
            }
          : city
      )
    );

    const device = cityData
      .find((c) => c.name === cityName)
      ?.devices.find((d) => d.deviceId === deviceId);

    if (device) {
      setLogs((l) => [
        {
          time: new Date().toLocaleTimeString(),
          msg: `${device.deviceName} turned ${!device.status ? "ON" : "OFF"}`,
        },
        ...l,
      ]);
    }
  };

  const filteredCities = cityData.filter((city) =>
    city.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="iot-page-container">
      <header className="iot-header">
        <h1>IoT Monitoring</h1>
        <input
          type="text"
          placeholder="🔍 Search City..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="iot-search"
        />
      </header>

      <div className="iot-city-container">
        {filteredCities.map((city) => (
          <div
            key={city.name}
            className="iot-city-card"
            onClick={() => setSelectedCity(city)}
          >
            <h2>{city.name}</h2>
            <p>
              {city.devices.filter((d) => d.status).length} /{" "}
              {city.devices.length} Devices Active
            </p>
          </div>
        ))}
      </div>

      {/* Modal */}
      {selectedCity && (
        <div className="modal-overlay" onClick={() => setSelectedCity(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-btn"
              onClick={() => setSelectedCity(null)}
            >
              ✕
            </button>
            <h2>
              {selectedCity.name} Devices ({selectedCity.devices.length})
            </h2>
            <div className="iot-grid">
              {selectedCity.devices.map((d) => (
                <div
                  key={d._id} // Use MongoDB _id as key
                  className={`iot-card ${!d.status ? "offline" : ""}`}
                >
                  <h3>{d.deviceName}</h3>
                  <p className="type">{d.type}</p>
                  <div className="iot-metrics">
                    <p>
                      🌡 Temp:{" "}
                      <span className={d.temp > 37 ? "alert" : ""}>
                        {d.temp}°C
                      </span>
                    </p>
                    <p>💧 Flow: {d.flow} L/s</p>
                    <p>
                      ⚙ Pressure:{" "}
                      <span className={d.pressure > 2.8 ? "alert" : ""}>
                        {d.pressure} bar
                      </span>
                    </p>
                    <p>📶 Level: {d.level}%</p>
                    <p>⚡ Voltage: {d.voltage} V</p>
                    <p>🔌 Current: {d.current} A</p>
                    <p>💡 Power: {d.power} W</p>
                    <p>🔋 Battery: {d.battery}%</p>
                  </div>
                  <button
                    className="iot-btn"
                    onClick={() => toggleStatus(selectedCity.name, d.deviceId)}
                  >
                    {d.status ? "Turn OFF" : "Turn ON"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="iot-log-section">
        <h3>📜 Event Log</h3>
        <div className="iot-log">
          {logs.map((l, i) => (
            <p key={i}>
              <span>[{l.time}]</span> {l.msg}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
