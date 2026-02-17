import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import SCADA from "./pages/SCADA";
import Reports from "./pages/Reports";
import Login from "./pages/login";
import ForgotPassword from "./pages/ForgotPassword";
import Signup from "./pages/Signup";
import DFU from "./pages/DFU";
import GIS from "./pages/GIS";
import IOT from "./pages/IoT";
import Alerts from "./pages/Alerts";
import RO from "./pages/RO";
import Analytics from "./pages/Analytics";
import ControlPanel from "./pages/ContolPanel";
import Solar from "./pages/Solar";

function App() {
  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/signup" element={<Signup />} />
        {/* Protected routes */}
        <Route path="/dashboard" element={isLoggedIn ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/scada" element={isLoggedIn ? <SCADA /> : <Navigate to="/login" />} />
        <Route path="/reports" element={isLoggedIn ? <Reports /> : <Navigate to="/login" />} />
        <Route path="/dfu" element={isLoggedIn ? <DFU /> : <Navigate to="/login" />} />
        <Route path="/gis" element={isLoggedIn ? <GIS /> : <Navigate to="/login" />} />
        <Route path="/iot" element={isLoggedIn ? <IOT /> : <Navigate to="/login" />} />
        <Route path="/alerts" element={isLoggedIn ? <Alerts /> : <Navigate to="/login" />} />
        <Route path="/ro" element={isLoggedIn ? <RO /> : <Navigate to="/login" />} />
        <Route path="/analytics" element={isLoggedIn ? <Analytics /> : <Navigate to="/login" />} />
        <Route path="/controlPanel" element={isLoggedIn ? <ControlPanel /> : <Navigate to="/login" />} />
        <Route path="/solar" element={isLoggedIn ? <Solar /> : <Navigate to="/login" />} />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
