import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import "../styles/login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaText, setCaptchaText] = useState("");
  const canvasRef = useRef(null);
  const navigate = useNavigate();

  const [projects, setProjects] = useState(0);
  const [stations, setStations] = useState(0);
  const [devices, setDevices] = useState(0);

  const [showPassword, setShowPassword] = useState(false);

  const rand = (min, max) => Math.random() * (max - min) + min;
  const genCode = (len = 5) => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({ length: len }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
  };

  const drawCaptcha = useCallback((code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const w = 220, h = 70;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#f2f2f2");
    bg.addColorStop(1, "#d9d9d9");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 400; i++) {
      const g = Math.floor(rand(80, 230));
      ctx.fillStyle = `rgba(${g},${g},${g},${rand(0.2, 0.5)})`;
      ctx.beginPath();
      ctx.arc(rand(0, w), rand(0, h), rand(0.5, 2.2), 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo(rand(0, w), rand(0, h));
      ctx.bezierCurveTo(
        rand(0, w), rand(0, h),
        rand(0, w), rand(0, h),
        rand(0, w), rand(0, h)
      );
      const gray = Math.floor(rand(40, 180));
      ctx.strokeStyle = `rgba(${gray},${gray},${gray},${rand(0.4, 0.8)})`;
      ctx.lineWidth = rand(1, 2.5);
      ctx.stroke();
    }

    const slice = w / (code.length + 1);
    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      const fontSize = rand(32, 44);
      ctx.font = `${Math.random() > 0.5 ? "italic " : ""}${fontSize}px Arial Black`;
      ctx.textBaseline = "middle";

      const x = slice * (i + 0.7) + rand(-5, 5);
      const y = h / 2 + rand(-8, 8);
      const angle = rand(-0.4, 0.4);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const shade1 = Math.floor(rand(0, 80));
      const shade2 = Math.floor(rand(180, 255));
      const fg = ctx.createLinearGradient(-10, -10, 40, 40);
      fg.addColorStop(0, `rgb(${shade1},${shade1},${shade1})`);
      fg.addColorStop(1, `rgb(${shade2},${shade2},${shade2})`);
      ctx.fillStyle = fg;

      ctx.fillText(ch, 0, 0);
      ctx.strokeStyle = "rgba(0,0,0,0.4)";
      ctx.lineWidth = 1;
      ctx.strokeText(ch, 0, 0);

      ctx.restore();
    }

    const imgData = ctx.getImageData(0, 0, w, h);
    const tmp = ctx.createImageData(w, h);
    const amplitude = 6;
    const frequency = 0.09;

    for (let y = 0; y < h; y++) {
      const offset = Math.sin(y * frequency) * amplitude;
      for (let x = 0; x < w; x++) {
        const src = (y * w + x) * 4;
        const dst = (y * w + Math.floor(x + offset)) * 4;
        if (dst >= 0 && dst < tmp.data.length) {
          tmp.data[dst] = imgData.data[src];
          tmp.data[dst + 1] = imgData.data[src + 1];
          tmp.data[dst + 2] = imgData.data[src + 2];
          tmp.data[dst + 3] = imgData.data[src + 3];
        }
      }
    }

    ctx.putImageData(tmp, 0, 0);
  }, []);

  const generateCaptcha = useCallback(() => {
    const code = genCode(5);
    setCaptchaText(code);
    drawCaptcha(code);
  }, [drawCaptcha]);

  useEffect(() => {
    const animateValue = (start, end, duration, setter) => {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        setter(Math.floor(progress * (end - start) + start));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    animateValue(0, 120, 2000, setProjects);
    animateValue(0, 45, 2000, setStations);
    animateValue(0, 18, 2000, setDevices);

    generateCaptcha();
  }, [generateCaptcha]);

  useEffect(() => {
    if (captchaText) drawCaptcha(captchaText);
  }, [captchaText, drawCaptcha]);

  // ----------------- LOGIN SUBMIT --------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password || !captchaInput) {
      alert("⚠️ Please fill all fields!");
      return;
    }

    if (captchaInput.trim().toUpperCase() !== captchaText.toUpperCase()) {
      alert("❌ Incorrect Captcha!");
      setCaptchaInput("");
      generateCaptcha();
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:4000/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});


      const data = await res.json();

      if (!data.success) {
        alert("❌ " + data.message);
        return;
      }
      navigate("/dashboard");

    } catch (err) {
      alert("⚠️ Server Error!");
    }
  };

  return (
    <div className="login-container">

      <div className="info-section">
        <h2>Welcome to WIMS</h2>
        <p>Real-time monitoring and management of water resources.</p>

        <div className="stats-container">
          <div className="stat-box">
            <h3>{projects}</h3>
            <p>Projects Monitored</p>
          </div>

          <div className="stat-box">
            <h3>{stations}</h3>
            <p>SCADA Stations</p>
          </div>

          <div className="stat-box">
            <h3>{devices}</h3>
            <p>IoT Devices</p>
          </div>
        </div>
      </div>

      <div className="login-section">
        <h2>Login</h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div className="input-group captcha">
            <label>Enter Captcha</label>

            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <canvas
                ref={canvasRef}
                width={220}
                height={70}
                style={{ borderRadius: 6, boxShadow: "0 1px 3px rgba(0,0,0,0.15)" }}
              />

              <div className="captcha-controls">
                <button
                  type="button"
                  onClick={() => {
                    setCaptchaInput("");
                    generateCaptcha();
                  }}
                >
                  ↻
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const msg = new SpeechSynthesisUtterance(
                      captchaText.split("").join(" ")
                    );
                    speechSynthesis.speak(msg);
                  }}
                >
                  🔊
                </button>
              </div>
            </div>

            <input
              type="text"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="Type the characters you see"
              autoComplete="off"
            />
          </div>

          <button type="submit" className="login-btn">
            Login
          </button>

          <p className="links">
            <Link to="/forgot-password">Forgot Password?</Link>
            <Link to="/signup">Signup</Link>
          </p>
        </form>
      </div>
    </div>
  );
}