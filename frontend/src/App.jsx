
import "./App.css";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import Automation from "./pages/Automation";
import IOCExplorer from "./pages/IOCExplorer";
import ThreatMap from "./pages/ThreatMap";
import PhishingAnalyzer from "./pages/PhishingAnalyzer";
import Investigations from "./pages/Investigations";
import SecurityEventSimulator from "./pages/SecurityEventSimulator";

function App() {
  return (
    <BrowserRouter>
      <div className="app">

        {/* Sidebar */}
        <aside className="sidebar">

          <div className="logo">
            <span className="logo-icon">🛡️</span>
            <span>Threat Intel</span>
          </div>

          <nav className="nav-menu">

            <NavLink to="/" end>
              📊 <span>Dashboard</span>
            </NavLink>

            <NavLink to="/alerts">
              🚨 <span>Alerts</span>
            </NavLink>

            <NavLink to="/simulator">
              🧪 <span>Event Simulator</span>
            </NavLink>

            <NavLink to="/investigations">
              🔬 <span>Investigations</span>
            </NavLink>

            <NavLink to="/analytics">
              📈 <span>Analytics</span>
            </NavLink>

            <NavLink to="/automation">
              ⚙️ <span>Automation</span>
            </NavLink>

            <NavLink to="/ioc">
              🔎 <span>IOC Explorer</span>
            </NavLink>

            <NavLink to="/map">
              🌍 <span>Threat Map</span>
            </NavLink>

            <NavLink to="/phishing">
              🎣 <span>Phishing Analyzer</span>
            </NavLink>

          </nav>

          <div className="sidebar-footer">
            <p>Threat Intel Platform</p>
            <small>v1.0</small>
          </div>

        </aside>

        {/* Main Content */}
        <main className="main-content">

          <header className="topbar">
            <div>
              <h2>Security Operations Center</h2>
              <p>Automated Threat Intelligence Platform</p>
            </div>

            <div className="topbar-status">
              <span className="status-dot"></span>
              System Online
            </div>
          </header>

          <section className="page-content">

            <Routes>

              <Route path="/" element={<Dashboard />} />

              <Route path="/alerts" element={<Alerts />} />

              <Route
                path="/simulator"
                element={<SecurityEventSimulator />}
              />

              <Route
                path="/investigations"
                element={<Investigations />}
              />

              <Route path="/analytics" element={<Analytics />} />

              <Route path="/automation" element={<Automation />} />

              <Route path="/ioc" element={<IOCExplorer />} />

              <Route path="/map" element={<ThreatMap />} />

              <Route
                path="/phishing"
                element={<PhishingAnalyzer />}
              />

            </Routes>

          </section>

        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;
