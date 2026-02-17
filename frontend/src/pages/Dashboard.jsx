import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "../App.css";
import { FiLogOut, FiUser, FiArrowLeft } from "react-icons/fi";

function Dashboard() {
  const [fontSize, setFontSize] = useState(16);
  const [language, setLanguage] = useState("en");
  const [dashboardData, setDashboardData] = useState(null);
  const [userEmail, setUserEmail] = useState("");
  const navigate = useNavigate();

  const modules = [
    { name_en: "SCADA", name_hi: "स्काडा", path: "/scada", img: "/assets/SCADA.png" },
    { name_en: "GIS", name_hi: "जीआईएस", path: "/gis", img: "/assets/GIS.png" },
    { name_en: "Control Panel", name_hi: "कंट्रोल पैनल", path: "/controlpanel", img: "/assets/ControlPanel.png" },
    { name_en: "Reports", name_hi: "रिपोर्ट्स", path: "/reports", img: "/assets/Reports.png" },
    { name_en: "DFU", name_hi: "डीएफयू", path: "/dfu", img: "/assets/DFU.png" },
    { name_en: "RO", name_hi: "आरओ", path: "/ro", img: "/assets/RO.png" },
    { name_en: "Solar", name_hi: "सोलर", path: "/solar", img: "/assets/Solar.png" },
    { name_en: "IoT", name_hi: "आईओटी", path: "/iot", img: "/assets/IoT.png" },
    { name_en: "Alerts", name_hi: "अलर्ट्स", path: "/alerts", img: "/assets/Alerts.png" },
    { name_en: "Analytics", name_hi: "एनालिटिक्स", path: "/analytics", img: "/assets/Analytics.png" },
  ];

  // Fetch dashboard data
  useEffect(() => {
    fetch("http://localhost:4000/api/dashboard-data")
      .then((res) => res.json())
      .then((data) => {
        setDashboardData(data);
        setUserEmail(data.userEmail || "user@example.com");
      })
      .catch((err) => console.error("Error:", err));
  }, []);

  const title = language === "en"
    ? "Integrated Water Information Management System"
    : "एकीकृत जल सूचना प्रबंधन प्रणाली";

  // Logout confirmation function
  const logoutConfirmation = () => {
    if (window.confirm("Do you want to log out?")) {
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      // Push the current state to prevent going back
      window.history.pushState(null, "", window.location.pathname);
    }
  };

  // Handle in-page back button
  const handleBack = () => {
    logoutConfirmation();
  };

  // Ask for logout when browser back button is clicked
  useEffect(() => {
    // Push initial state to history
    window.history.pushState(null, "", window.location.pathname);

    const handlePopState = () => {
      logoutConfirmation();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  return (
    <div className="dashboard" style={{ fontSize: `${fontSize}px` }}>
      {/* TOP BAR */}
      <div className="top-bar">
        <div className="top-buttons">
          <button onClick={handleBack}>
            <FiArrowLeft /> Back
          </button>
          <button onClick={() => setFontSize(fontSize + 2)}>A+</button>
          <button onClick={() => setFontSize(16)}>A</button>
          <button onClick={() => setFontSize(Math.max(12, fontSize - 2))}>A-</button>
          <button onClick={() => setLanguage("en")}>English</button>
          <button onClick={() => setLanguage("hi")}>हिंदी</button>
        </div>

        <div className="profile-section">
          <FiUser className="profile-icon" size={36} />
          <div className="profile-email">{userEmail}</div>
        </div>

        <button className="logout-icon" onClick={logoutConfirmation}>
          <FiLogOut size={26} />
        </button>
      </div>

      <div className="topbar-gap"></div>

      <h1 className="dashboard-title">{title}</h1>

      <div className="modules">
        {modules.map((m) => (
          <Link key={m.name_en} to={m.path} className="module-link">
            <img src={m.img} alt={m.name_en} className="module-image" />
            <p className="module-name">{language === "en" ? m.name_en : m.name_hi}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
