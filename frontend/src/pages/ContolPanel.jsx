import React, { useEffect, useRef, useState } from "react";
import "../styles/controlpanel.css";
export default function App() {
  // --- Process state (simulated)
  const [tankLevel, setTankLevel] = useState(47.2);
  const [flow, setFlow] = useState(12.1);
  const [pressure, setPressure] = useState(138); // kPa
  const [temp, setTemp] = useState(22.3); // °C

  // actuators
  const [pumpOn, setPumpOn] = useState(false);
  const [valveOpen, setValveOpen] = useState(true);

  // control & comms
  const [plcAuto, setPlcAuto] = useState(true);
  const [rtuOnline, setRtuOnline] = useState(true);
  const [plcOnline, setPlcOnline] = useState(true);

  // setpoints editable (level)
  const [lowLevelSP, setLowLevelSP] = useState(30);
  const [highLevelSP, setHighLevelSP] = useState(80);

  // other sensor thresholds (fixed for now)
  const pressureLow = 80; // kPa (0.8 bar)
  const pressureHigh = 350; // kPa (3.5 bar)
  const flowLow = 5; // L/s
  const tempHigh = 45; // °C

  // alarms & logs
  const [alarms, setAlarms] = useState([]); // {id, text, active}
  const [logs, setLogs] = useState([]);

  // last-change timestamps for tooltips
  const [lastPumpChange, setLastPumpChange] = useState(null);
  const [lastValveChange, setLastValveChange] = useState(null);
  const [lastPLCAction, setLastPLCAction] = useState(null);
  const [lastTankChange, setLastTankChange] = useState(null);

  // beep/audio
  const [beepOn, setBeepOn] = useState(false);
  const audioCtxRef = useRef(null);
  const beepIntervalRef = useRef(null);

  // animation ref
  const flowAnimRef = useRef(0);

  // helper: push log
  function pushLog(text) {
    const entry = `${new Date().toLocaleTimeString()} — ${text}`;
    setLogs((s) => [entry, ...s].slice(0, 500));
  }

  // helper: set/clear alarm
  function setAlarm(id, text, active) {
    setAlarms((prev) => {
      const found = prev.find((a) => a.id === id);
      if (active && !found) {
        pushLog(`ALARM: ${text}`);
        return [{ id, text, active: true }, ...prev];
      }
      if (!active && found) {
        pushLog(`OK: ${text} cleared`);
        return prev.filter((a) => a.id !== id);
      }
      return prev;
    });
  }

  // simulation loop (2s cadence)
  useEffect(() => {
    const tick = setInterval(() => {
      setTemp((t) => Number((t + (Math.random() - 0.5) * 0.06).toFixed(2)));
      setPressure((p) => Math.max(40, Math.min(400, Math.round(p + (Math.random() - 0.5) * 3))));

      setFlow((f) => {
        const base = valveOpen ? 18 : 2;
        const boost = pumpOn ? 14 : 0;
        const next = Math.max(0, base + boost + (Math.random() - 0.5) * 3);
        return Number(next.toFixed(1));
      });

      setTankLevel((L) => {
        let delta = 0;
        if (pumpOn && !valveOpen) delta += 0.9;
        if (valveOpen) delta -= Math.min(1.8, (flow || 10) * 0.03);
        delta += (Math.random() - 0.5) * 0.14;
        let next = Math.max(0, Math.min(100, Number((L + delta).toFixed(3))));
        if (Math.abs(next - L) > 0.01) setLastTankChange(new Date());
        return next;
      });

      // occasional comms glitch
      if (Math.random() < 0.006) {
        setRtuOnline(false);
        pushLog("RTU: connection lost");
        setTimeout(() => {
          setRtuOnline(true);
          pushLog("RTU: connection restored");
        }, 3000 + Math.random() * 4000);
      }
      if (Math.random() < 0.004) {
        setPlcOnline(false);
        pushLog("PLC: offline");
        setTimeout(() => {
          setPlcOnline(true);
          pushLog("PLC: back online");
        }, 4000 + Math.random() * 6000);
      }
    }, 2000);

    return () => clearInterval(tick);
  }, [pumpOn, valveOpen, flow]);

  // PLC automatic control using live setpoints
  useEffect(() => {
    if (!plcAuto || !plcOnline || !rtuOnline) return;
    const id = setInterval(() => {
      setTankLevel((L) => {
        if (L < lowLevelSP && !pumpOn) {
          setPumpOn(true);
          setLastPLCAction(new Date());
          setLastPumpChange(new Date());
          pushLog(`PLC: Level ${L.toFixed(1)}% < ${lowLevelSP}% -> START pump`);
        }
        if (L > highLevelSP && pumpOn) {
          setPumpOn(false);
          setLastPLCAction(new Date());
          setLastPumpChange(new Date());
          pushLog(`PLC: Level ${L.toFixed(1)}% > ${highLevelSP}% -> STOP pump`);
        }
        // valve control (hysteresis)
        if (L > Math.min(55, highLevelSP) && valveOpen) {
          setValveOpen(false);
          setLastPLCAction(new Date());
          setLastValveChange(new Date());
          pushLog(`PLC: Level ${L.toFixed(1)}% high -> CLOSE valve`);
        }
        if (L < Math.max(45, lowLevelSP) && !valveOpen) {
          setValveOpen(true);
          setLastPLCAction(new Date());
          setLastValveChange(new Date());
          pushLog(`PLC: Level ${L.toFixed(1)}% low -> OPEN valve`);
        }
        return L;
      });
    }, 1100);
    return () => clearInterval(id);
  }, [plcAuto, pumpOn, valveOpen, plcOnline, rtuOnline, lowLevelSP, highLevelSP]);

  // evaluate alarms based on thresholds
  useEffect(() => {
    // Level
    setAlarm("low-level", `Low Level (${tankLevel.toFixed(1)}%)`, tankLevel < lowLevelSP);
    setAlarm("high-level", `High Level (${tankLevel.toFixed(1)}%)`, tankLevel > highLevelSP);
    // Pressure
    setAlarm("low-pressure", `Low Pressure (${pressure} kPa)`, pressure < pressureLow);
    setAlarm("high-pressure", `High Pressure (${pressure} kPa)`, pressure > pressureHigh);
    // Flow
    setAlarm("low-flow", `Low Flow (${flow.toFixed(1)} L/s)`, flow < flowLow);
    // Temp
    setAlarm("high-temp", `High Temperature (${temp.toFixed(1)} °C)`, temp > tempHigh);
  }, [tankLevel, pressure, flow, temp, lowLevelSP, highLevelSP]);

  // animate pump impeller
  useEffect(() => {
    let frame = 0;
    let raf = null;
    function step() {
      frame += pumpOn ? 6 : 1;
      flowAnimRef.current = frame;
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [pumpOn]);

  // beep control (Web Audio)
  const ensureAudioContext = () => {
    if (!audioCtxRef.current) {
      try {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        console.warn("AudioContext creation failed:", e);
        audioCtxRef.current = null;
      }
    }
    return audioCtxRef.current;
  };

  function playBeepOnce() {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = 880;
    g.gain.value = 0.0015;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    // short beep
    setTimeout(() => {
      o.stop();
      o.disconnect();
      g.disconnect();
    }, 180);
  }

  // start periodic beep when any active alarm and beepOn true
  useEffect(() => {
    // if beep disabled or no alarms => clear interval
    if (!beepOn || alarms.length === 0) {
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
        beepIntervalRef.current = null;
      }
      return;
    }
    // ensure audio context was created by a user interaction — if not, try to create (may be blocked)
    ensureAudioContext();
    // play immediately and then repeat
    playBeepOnce();
    if (beepIntervalRef.current) clearInterval(beepIntervalRef.current);
    beepIntervalRef.current = setInterval(() => {
      playBeepOnce();
    }, 1200);
    return () => {
      if (beepIntervalRef.current) {
        clearInterval(beepIntervalRef.current);
        beepIntervalRef.current = null;
      }
    };
  }, [beepOn, alarms.length]);

  // manual actions
  function manualTogglePump() {
    if (plcAuto) {
      pushLog("Operator attempted manual pump toggle while PLC in AUTO");
      return;
    }
    setPumpOn((p) => {
      const next = !p;
      setLastPumpChange(new Date());
      pushLog(`Operator: ${next ? "Start" : "Stop"} pump`);
      return next;
    });
  }

  function manualToggleValve() {
    if (plcAuto) {
      pushLog("Operator attempted manual valve toggle while PLC in AUTO");
      return;
    }
    setValveOpen((v) => {
      const next = !v;
      setLastValveChange(new Date());
      pushLog(`Operator: ${next ? "Open" : "Close"} valve`);
      return next;
    });
  }

  // ACK alarms (clear)
  function acknowledgeAlarms() {
    setAlarms([]);
    // stop beep immediately
    if (beepIntervalRef.current) {
      clearInterval(beepIntervalRef.current);
      beepIntervalRef.current = null;
    }
    pushLog("Operator: Acknowledged alarms");
  }

  // Export CSV
  function exportCsv() {
    if (!logs || logs.length === 0) {
      alert("No events to export");
      return;
    }
    const header = ["timestamp", "message"];
    const rows = logs.map((l) => {
      const parts = l.split(" — ");
      return [parts[0].replace(/,/g, ""), (parts[1] || "").replace(/,/g, " ")];
    });
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `scada_event_log_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushLog("Operator: Exported event log to CSV");
  }

  const flowDuration = pumpOn && valveOpen ? 700 : pumpOn && !valveOpen ? 1300 : 2600;
  const manualAllowed = !plcAuto;
  const networkHealthy = rtuOnline && plcOnline;
  const alarmCount = alarms.length;

  function fmtTime(dt) {
    return dt ? new Date(dt).toLocaleString() : "never";
  }

  // Render
  return (
    <div style={S.root}>
      <style>{globalCss}</style>

      {/* Top control (compact) */}
      <div style={S.topPanelCompact}>
        <div style={S.panelLeftCompact}>
          <div style={S.brand}>INDUSTRIAL SCADA</div>

          <div style={S.controlsRowCompact}>
            <div style={S.controlGroupCompact}>
              <div style={S.ctrlLabel}>PLC Mode</div>
              <button
                onClick={() => {
                  setPlcAuto((v) => {
                    setLastPLCAction(new Date());
                    pushLog(`Operator: set PLC to ${!v ? "AUTO" : "MANUAL"}`);
                    return !v;
                  });
                }}
                style={plcAuto ? S.metalBtnActiveCompact : S.metalBtnCompact}
                title={`PLC mode (last: ${fmtTime(lastPLCAction)})`}
              >
                {plcAuto ? "AUTO" : "MANUAL"}
              </button>
            </div>

            <div style={S.controlGroupCompact}>
              <div style={S.ctrlLabel}>Pump</div>
              <button
                onClick={manualTogglePump}
                style={manualAllowed ? (pumpOn ? S.metalBtnDangerCompact : S.metalBtnGreenCompact) : S.metalBtnDisabledCompact}
                disabled={!manualAllowed}
                title={`Pump last change: ${fmtTime(lastPumpChange)}`}
              >
                {pumpOn ? "STOP" : "START"}
              </button>
            </div>

            <div style={S.controlGroupCompact}>
              <div style={S.ctrlLabel}>Valve</div>
              <button
                onClick={manualToggleValve}
                style={manualAllowed ? (valveOpen ? S.metalBtnGreenCompact : S.metalBtnDangerCompact) : S.metalBtnDisabledCompact}
                disabled={!manualAllowed}
                title={`Valve last change: ${fmtTime(lastValveChange)}`}
              >
                {valveOpen ? "OPEN" : "CLOSED"}
              </button>
            </div>

            <div style={S.controlGroupCompact}>
              <div style={S.ctrlLabel}>Alarms</div>
              <button onClick={acknowledgeAlarms} style={S.metalBtnCompact}>ACK</button>
            </div>

            <div style={S.controlGroupCompact}>
              <div style={S.ctrlLabel}>Export</div>
              <button onClick={exportCsv} style={S.metalBtnCompact}>Export CSV</button>
            </div>
          </div>
        </div>

        <div style={S.panelRightCompact}>
          <div style={S.netRow}>
            <div style={S.netItem}><div style={{ ...S.netDot, background: rtuOnline ? "#10b981" : "#ef4444" }} /><div style={S.netLabel}>RTU {rtuOnline ? "OK" : "OFF"}</div></div>
            <div style={S.netItem}><div style={{ ...S.netDot, background: plcOnline ? "#10b981" : "#ef4444" }} /><div style={S.netLabel}>PLC {plcOnline ? (plcAuto ? "AUTO" : "MAN") : "OFF"}</div></div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <div style={{ ...S.netDot, background: networkHealthy ? "#bff3d2" : "#ffcccb" }} />
                <div style={{ color: "#9fb9cf", fontSize: 12 }}>Network</div>
              </div>

              <div style={{ marginLeft: 8, display: "flex", gap: 6, alignItems: "center" }}>
                <label style={{ fontSize: 12, color: "#9fb9cf" }}>Beep</label>
                <button
                  onClick={() => {
                    // user action enables audio context in many browsers
                    ensureAudioContext();
                    setBeepOn((b) => {
                      pushLog(`Operator: set beep ${!b ? "ON" : "OFF"}`);
                      return !b;
                    });
                  }}
                  style={beepOn ? S.metalBtnActiveCompact : S.metalBtnCompact}
                  title="Toggle alarm beep"
                >
                  {beepOn ? "ON" : "OFF"}
                </button>
              </div>

              <div style={{ marginLeft: 8, display: "flex", gap: 6, alignItems: "center" }}>
                <div style={{ fontSize: 12, color: "#ffdede", fontWeight: 800 }}>{alarmCount}</div>
                <div style={{ fontSize: 12, color: "#ffdede" }}>alarms</div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main */}
      <div style={S.main}>
        <div style={S.diagramCard}>
          <div style={S.diagramHeader}>
            <div style={{ fontWeight: 800 }}>Process Diagram</div>
            <div style={{ color: "#9fb9cf", fontSize: 13 }}>Horizontal layout — Tank → Pump → Valve</div>
          </div>

          <div style={S.diagramArea}>
            <svg viewBox="0 0 980 380" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="wg" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#60a5fa"/>
                  <stop offset="1" stopColor="#0369a1"/>
                </linearGradient>
                <filter id="ds" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.5"/></filter>
              </defs>

              {/* Tank */}
              <g transform="translate(40,30)">
                <rect x="0" y="0" width="160" height="320" rx="10" fill="#0b1220" stroke="#334155" strokeWidth="3" />
                <rect x="6" y={6 + (1 - tankLevel / 100) * 308} width="148" height={(tankLevel / 100) * 308} rx="6" fill="url(#wg)" title={`Level updated: ${fmtTime(lastTankChange)}`} />
                <text x="80" y="340" fontSize="14" fill="#cfefff" textAnchor="middle" fontWeight="700">Storage Tank</text>
                <text x="80" y="360" fontSize="13" fill="#a9d9ff" textAnchor="middle">Level: {tankLevel.toFixed(1)}%</text>

                {/* blinking alarm indicator for level alarms */}
                {alarms.some(a => a.id === "low-level" || a.id === "high-level") && (
                  <g transform="translate(170,18)">
                    <circle className="blink" r="8" fill="#ef4444" />
                    <text x="28" y="4" fontSize="11" fill="#fff">ALARM</text>
                  </g>
                )}
              </g>

              {/* Pipe 1 dashed (animated dashoffset) */}
              <g>
                <path id="pipe1" d="M220 212 L440 212" stroke="#9ee7ff" strokeWidth="14" strokeLinecap="round" fill="none" strokeDasharray="24 12" />
                <animate xlinkHref="#pipe1" attributeName="stroke-dashoffset" from="0" to="-36" dur={`${Math.max(0.3, flowDuration/1000)}s`} repeatCount="indefinite" />
              </g>

              {/* Pump */}
              <g transform="translate(460,160)">
                <rect x="0" y="0" width="120" height="120" rx="12" fill="#071126" stroke={pumpOn ? "#0ea5e9" : "#64748b"} strokeWidth="3" filter="url(#ds)"/>
                <g transform="translate(60,60)" title={`Pump last change: ${fmtTime(lastPumpChange)}`}>
                  <g transform={`rotate(${flowAnimRef.current % 360})`}>
                    <rect x="-24" y="-6" width="48" height="12" rx="3" fill={pumpOn ? "#60a5fa" : "#94a3b8"} />
                    <rect x="-6" y="-24" width="12" height="48" rx="3" fill={pumpOn ? "#60a5fa" : "#94a3b8"} />
                    <circle r="8" fill="#0b1220" stroke="#cfefff" strokeWidth="1"/>
                  </g>
                  <circle r={pumpOn ? 28 : 0} fill="rgba(96,165,250,0.06)">
                    {pumpOn && <animate attributeName="r" values="22;28;22" dur="1s" repeatCount="indefinite" />}
                    {pumpOn && <animate attributeName="opacity" values="0.25;0.06;0.25" dur="1s" repeatCount="indefinite" />}
                  </circle>
                </g>

                <text x="60" y="140" fontSize="14" fill="#cfefff" textAnchor="middle" fontWeight="700">Pump</text>
                <text x="60" y="160" fontSize="12" fill="#a9d9ff" textAnchor="middle">{pumpOn ? "RUNNING" : "STOPPED"}</text>

                {/* pump alarm (pressure) */}
                {alarms.some(a => a.id === "low-pressure" || a.id === "high-pressure") && (
                  <g transform="translate(136,8)"><circle className="blink" r="8" fill="#ef4444"/><text x="28" y="4" fontSize="11" fill="#fff">ALARM</text></g>
                )}
              </g>

              {/* Pipe 2 dashed */}
              <g>
                <path id="pipe2" d="M600 212 L820 212" stroke="#9ee7ff" strokeWidth="14" strokeLinecap="round" fill="none" strokeDasharray="24 12" />
                <animate xlinkHref="#pipe2" attributeName="stroke-dashoffset" from="0" to="-36" dur={`${Math.max(0.3, flowDuration/1000)}s`} repeatCount="indefinite" />
              </g>

              {/* Valve */}
              <g transform="translate(840,160)">
                <rect x="0" y="0" width="120" height="120" rx="12" fill="#071126" stroke="#64748b" strokeWidth="3" />
                <rect x="42" y="36" width="36" height="48" rx="6" fill={valveOpen ? "#10b981" : "#ef4444"} title={`Valve last change: ${fmtTime(lastValveChange)}`} />
                <text x="60" y="140" fontSize="14" fill="#cfefff" textAnchor="middle" fontWeight="700">Valve</text>
                <text x="60" y="160" fontSize="12" fill="#a9d9ff" textAnchor="middle">{valveOpen ? "OPEN" : "CLOSED"}</text>

                {/* blinking alarm near valve if flow/level cause issues */}
                {alarms.some(a => a.id === "low-flow") && (
                  <g transform="translate(136,8)"><circle className="blink" r="8" fill="#ef4444"/><text x="28" y="4" fontSize="11" fill="#fff">ALARM</text></g>
                )}
              </g>

              {/* Sensors readouts */}
              <g transform="translate(240,70)">
                <rect x="0" y="0" width="120" height="44" rx="6" fill="#071126" stroke="#3b4a59"/>
                <text x="60" y="18" fontSize="12" fill="#cfefff" textAnchor="middle">Flow</text>
                <text x="60" y="36" fontSize="14" fill={flow < flowLow ? "#ffbaba" : "#a9d9ff"} textAnchor="middle">{flow.toFixed(1)} L/s</text>
                {flow < flowLow && <circle className="blink" cx="110" cy="6" r="6" fill="#ef4444" />}
              </g>

              <g transform="translate(460,70)">
                <rect x="0" y="0" width="120" height="44" rx="6" fill="#071126" stroke="#3b4a59"/>
                <text x="60" y="18" fontSize="12" fill="#cfefff" textAnchor="middle">Pressure</text>
                <text x="60" y="36" fontSize="14" fill={(pressure < pressureLow || pressure > pressureHigh) ? "#ffbaba" : "#a9d9ff"} textAnchor="middle">{pressure} kPa</text>
                {(pressure < pressureLow || pressure > pressureHigh) && <circle className="blink" cx="110" cy="6" r="6" fill="#ef4444" />}
              </g>

              <g transform="translate(680,70)">
                <rect x="0" y="0" width="120" height="44" rx="6" fill="#071126" stroke="#3b4a59"/>
                <text x="60" y="18" fontSize="12" fill="#cfefff" textAnchor="middle">Temp</text>
                <text x="60" y="36" fontSize="14" fill={temp > tempHigh ? "#ffbaba" : "#a9d9ff"} textAnchor="middle">{temp.toFixed(1)} °C</text>
                {temp > tempHigh && <circle className="blink" cx="110" cy="6" r="6" fill="#ef4444" />}
              </g>

              {/* RTU & PLC */}
              <g transform="translate(260,300)">
                <rect x="0" y="0" width="120" height="48" rx="8" fill="#0b1220" stroke="#3b5060"/>
                <text x="60" y="30" fontSize="14" fill="#cfefff" textAnchor="middle">RTU</text>
                <text x="60" y="44" fontSize="11" fill="#94bcd8" textAnchor="middle">{rtuOnline ? "ONLINE" : "OFFLINE"}</text>
                {!rtuOnline && <circle className="blink" cx="130" cy="14" r="8" fill="#ef4444" />}
              </g>

              <g transform="translate(560,300)">
                <rect x="0" y="0" width="120" height="48" rx="8" fill="#0b1220" stroke="#3b5060"/>
                <text x="60" y="30" fontSize="14" fill="#cfefff" textAnchor="middle">PLC</text>
                <text x="60" y="44" fontSize="11" fill="#94bcd8" textAnchor="middle">{plcOnline ? (plcAuto ? "AUTO" : "MANUAL") : "OFFLINE"}</text>
                {!plcOnline && <circle className="blink" cx="130" cy="14" r="8" fill="#ef4444" />}
              </g>

              {/* network */}
              <g>
                <line x1="320" y1="324" x2="560" y2="324" stroke="#6ee7b7" strokeWidth="2" strokeDasharray="6 4" />
                <text x="440" y="314" fontSize="11" fill="#cfefff" textAnchor="middle">Ethernet / Fieldbus</text>
                <circle cx={rtuOnline ? 320 : 320} cy={324} r={4} fill={rtuOnline ? "#10b981" : "#ef4444"} />
                <circle cx={plcOnline ? 560 : 560} cy={324} r={4} fill={plcOnline ? "#10b981" : "#ef4444"} />
              </g>
            </svg>
          </div>
        </div>

        {/* Right quick panel with setpoints */}
        <div style={S.sidePanel}>
          <div style={{ fontWeight: 800, color: "#cfefff" }}>Quick Status</div>

          <div style={S.statusRow}><div style={S.statusLabel}>Level</div><div style={S.statusValue}>{tankLevel.toFixed(1)}%</div></div>
          <div style={S.statusRow}><div style={S.statusLabel}>Flow</div><div style={S.statusValue}>{flow.toFixed(1)} L/s</div></div>
          <div style={S.statusRow}><div style={S.statusLabel}>Pressure</div><div style={S.statusValue}>{pressure} kPa</div></div>
          <div style={S.statusRow}><div style={S.statusLabel}>Temp</div><div style={S.statusValue}>{temp.toFixed(1)} °C</div></div>

          <div style={{ height: 8 }} />

          <div style={S.infoBox}>
            <div style={{ fontSize: 13, color: "#cfefff", fontWeight: 700 }}>PLC Setpoints</div>

            <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "#9fb9cf" }}>Low Level (%)</div>
              <input
                type="number"
                value={lowLevelSP}
                min={0}
                max={highLevelSP - 1}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v)) {
                    setLowLevelSP(v);
                    pushLog(`Operator: Low setpoint set to ${v}%`);
                    setLastPLCAction(new Date());
                  }
                }}
                style={{ width: 72, padding: "6px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)", background: "#081223", color: "#cfefff" }}
                title="Minimum level to start pump"
              />
            </div>

            <div style={{ marginTop: 8, display: "flex", gap: 8, alignItems: "center" }}>
              <div style={{ fontSize: 12, color: "#9fb9cf" }}>High Level (%)</div>
              <input
                type="number"
                value={highLevelSP}
                min={lowLevelSP + 1}
                max={100}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isNaN(v)) {
                    setHighLevelSP(v);
                    pushLog(`Operator: High setpoint set to ${v}%`);
                    setLastPLCAction(new Date());
                  }
                }}
                style={{ width: 72, padding: "6px 8px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.06)", background: "#081223", color: "#cfefff" }}
                title="Maximum level to stop pump"
              />
            </div>

            <div style={{ marginTop: 8, color: "#9fb9cf", fontSize: 12 }}>
              Current SPs: start below <strong style={{ color: "#cfefff" }}>{lowLevelSP}%</strong>, stop above <strong style={{ color: "#cfefff" }}>{highLevelSP}%</strong>
            </div>
          </div>

          <div style={{ height: 8 }} />

          <div style={S.infoBox}>
            <div style={{ fontSize: 13, color: "#ffdede", fontWeight: 700 }}>Alarms</div>
            <div style={{ marginTop: 8 }}>
              {alarms.length === 0 ? <div style={{ color: "#9fb9cf" }}>No active alarms</div> :
                alarms.map((a) => (
                  <div key={a.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0" }}>
                    <div style={{ width: 10, height: 10, background: "#ef4444", borderRadius: 3 }} />
                    <div style={{ color: "#ffdede" }}>{a.text}</div>
                  </div>
                ))
              }
            </div>
          </div>

          <div style={{ height: 8 }} />

          <div style={S.infoBox}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#cfefff" }}>Network</div>
            <div style={{ marginTop: 8, color: "#9fb9cf" }}>
              RTU: {rtuOnline ? "ONLINE" : "OFFLINE"}<br />
              PLC: {plcOnline ? (plcAuto ? "AUTO" : "MANUAL") : "OFFLINE"}
            </div>
          </div>
        </div>
      </div>

      {/* Event Log bottom */}
      <div style={S.logArea}>
        <div style={{ fontWeight: 800, marginBottom: 8, color: "#cfefff" }}>Event Log</div>
        <div style={S.logBox}>
          {logs.length === 0 ? (
            <div style={{ color: "#9fb9cf" }}>No events yet. Actions and PLC decisions appear here.</div>
          ) : (
            <div>
              {logs.map((l, i) => (
                <div key={i} style={{ padding: "6px 0", borderBottom: "1px dashed rgba(255,255,255,0.03)", color: "#d7eefc" }}>
                  {l}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 12 }} />
      <footer style={{ color: "#9fb9cf", fontSize: 13 }}>Demo • Industrial panel • Interactive SCADA mimic</footer>
    </div>
  );
}

/* ---------------------- Styling ---------------------- */

const S = {
  root: {
    minHeight: "100vh",
    padding: 12,
    background: "linear-gradient(180deg,#071025 0%, #0b1220 60%)",
    color: "#e6f6ff",
    fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
    boxSizing: "border-box",
  },
  topPanelCompact: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "linear-gradient(180deg,#0c1622,#0b1220)",
    padding: "8px 10px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.04)",
    boxShadow: "inset 0 -2px 0 rgba(0,0,0,0.35), 0 6px 12px rgba(2,6,23,0.5)",
    marginBottom: 12,
  },
  panelLeftCompact: { display: "flex", gap: 12, alignItems: "center" },
  brand: { fontWeight: 800, color: "#cfefff", letterSpacing: 1, fontSize: 13 },
  controlsRowCompact: { display: "flex", gap: 8, alignItems: "center" },
  controlGroupCompact: { display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-start" },
  ctrlLabel: { fontSize: 11, color: "#9fb9cf" },

  metalBtnCompact: {
    padding: "6px 10px",
    borderRadius: 6,
    background: "linear-gradient(180deg,#3b4750,#1f2933)",
    color: "#d7eefc",
    border: "1px solid rgba(255,255,255,0.06)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.02), 0 3px 8px rgba(0,0,0,0.5)",
    cursor: "pointer",
    fontWeight: 700,
    fontSize: 12,
  },
  metalBtnActiveCompact: {
    padding: "6px 10px",
    borderRadius: 6,
    background: "linear-gradient(180deg,#9ee7ff,#0ea5e9)",
    color: "#042a39",
    border: "1px solid rgba(255,255,255,0.06)",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 12px rgba(2,6,23,0.45)",
    cursor: "pointer",
    fontWeight: 800,
    fontSize: 12,
  },
  metalBtnGreenCompact: {
    padding: "6px 10px",
    borderRadius: 6,
    background: "linear-gradient(180deg,#0b5f44,#064e3b)",
    color: "#dff7ef",
    border: "1px solid rgba(255,255,255,0.03)",
    cursor: "pointer",
    fontWeight: 800,
    fontSize: 12,
  },
  metalBtnDangerCompact: {
    padding: "6px 10px",
    borderRadius: 6,
    background: "linear-gradient(180deg,#6b021b,#4c0519)",
    color: "#ffdede",
    border: "1px solid rgba(255,255,255,0.03)",
    cursor: "pointer",
    fontWeight: 800,
    fontSize: 12,
  },
  metalBtnDisabledCompact: {
    padding: "6px 10px",
    borderRadius: 6,
    background: "linear-gradient(180deg,#22303a,#1a242a)",
    color: "#6f8597",
    border: "1px solid rgba(255,255,255,0.02)",
    cursor: "not-allowed",
    fontWeight: 600,
    fontSize: 12,
  },

  panelRightCompact: { display: "flex", alignItems: "center", gap: 8 },
  netRow: { display: "flex", gap: 8, alignItems: "center" },
  netItem: { display: "flex", gap: 6, alignItems: "center" },
  netDot: { width: 12, height: 12, borderRadius: 4 },
  netLabel: { color: "#cfefff", fontSize: 12 },
  netLabelSmall: { color: "#9fb9cf", fontSize: 11 },

  main: { display: "flex", gap: 12, alignItems: "flex-start" },
  diagramCard: {
    flex: 1,
    background: "linear-gradient(180deg,#071126,#071029)",
    borderRadius: 8,
    padding: 8,
    border: "1px solid rgba(255,255,255,0.03)",
    boxShadow: "0 10px 30px rgba(2,6,23,0.6)",
    minHeight: 420,
  },
  diagramHeader: { marginBottom: 6, color: "#cfefff" },
  diagramArea: { height: 360, borderRadius: 8, overflow: "hidden", background: "linear-gradient(180deg, rgba(255,255,255,0.01), rgba(255,255,255,0.005))", padding: 6 },

  sidePanel: {
    width: 320,
    background: "#071126",
    borderRadius: 8,
    padding: 10,
    border: "1px solid rgba(255,255,255,0.03)",
    minHeight: 420,
  },
  statusRow: { display: "flex", justifyContent: "space-between", padding: "6px 0", color: "#9fb9cf" },
  statusLabel: { fontSize: 13 },
  statusValue: { fontWeight: 800, color: "#cfefff" },
  infoBox: { marginTop: 8, padding: 8, borderRadius: 8, border: "1px solid rgba(255,255,255,0.02)" },

  logArea: { marginTop: 12 },
  logBox: { maxHeight: 240, overflowY: "auto", padding: 10, borderRadius: 8, background: "linear-gradient(180deg,#061426,#071126)", border: "1px solid rgba(255,255,255,0.02)" },
};

const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap');
  body { margin:0; }
  svg { shape-rendering: geometricPrecision; }
  .blink { animation: scada-blink 1s infinite; }
  @keyframes scada-blink { 0% { opacity: 1; } 50% { opacity: 0.18; } 100% { opacity: 1; } }
  input[type=number]::-webkit-inner-spin-button, input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  @media (max-width: 980px) {
    .diagramArea { height: 280px !important; }
  }
`;