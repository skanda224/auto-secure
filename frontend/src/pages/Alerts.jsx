import { useState } from "react";

function Alerts() {
  const [search, setSearch] = useState("");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedAlert, setSelectedAlert] = useState(null);

  const alerts = [
    {
      id: "ALT-001",
      title: "Phishing URL detected",
      type: "Phishing",
      severity: "Critical",
      status: "Open",
      time: "2 min ago",
      source: "IOC Analyzer",
      description:
        "A suspicious URL was identified and classified as a potential phishing indicator.",
    },
    {
      id: "ALT-002",
      title: "Suspicious IP detected",
      type: "Network",
      severity: "High",
      status: "Open",
      time: "8 min ago",
      source: "Network Monitor",
      description:
        "Network traffic was observed communicating with a suspicious IP address.",
    },
    {
      id: "ALT-003",
      title: "Malware hash detected",
      type: "Malware",
      severity: "High",
      status: "Investigating",
      time: "15 min ago",
      source: "Threat Intelligence",
      description:
        "A file hash matching a known malware indicator was detected.",
    },
    {
      id: "ALT-004",
      title: "Unusual DNS activity",
      type: "DNS",
      severity: "Medium",
      status: "Open",
      time: "24 min ago",
      source: "DNS Monitor",
      description:
        "Unusual DNS request patterns were detected from an internal system.",
    },
    {
      id: "ALT-005",
      title: "Multiple failed login attempts",
      type: "Authentication",
      severity: "High",
      status: "Resolved",
      time: "41 min ago",
      source: "Authentication Monitor",
      description:
        "Multiple failed authentication attempts were detected from the same source.",
    },
    {
      id: "ALT-006",
      title: "Port scanning activity",
      type: "Network",
      severity: "Medium",
      status: "Resolved",
      time: "1 hour ago",
      source: "Network Monitor",
      description:
        "A host was observed scanning multiple ports on the monitored network.",
    },
  ];

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      alert.title.toLowerCase().includes(search.toLowerCase()) ||
      alert.type.toLowerCase().includes(search.toLowerCase()) ||
      alert.id.toLowerCase().includes(search.toLowerCase());

    const matchesSeverity =
      severityFilter === "All" || alert.severity === severityFilter;

    const matchesStatus =
      statusFilter === "All" || alert.status === statusFilter;

    return matchesSearch && matchesSeverity && matchesStatus;
  });

  return (
    <div className="page alerts-page">

      {/* Header */}

      <div className="page-header">
        <div>
          <h1>Alerts</h1>
          <p>
            Monitor, investigate, and manage security alerts.
          </p>
        </div>
      </div>


      {/* Alert Statistics */}

      <div className="stats-grid alert-stats">

        <div className="stat-card">
          <span className="stat-icon">🚨</span>

          <div>
            <p>Total Alerts</p>
            <h2>56</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🔴</span>

          <div>
            <p>Critical</p>
            <h2>8</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🟠</span>

          <div>
            <p>High</p>
            <h2>21</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🔵</span>

          <div>
            <p>Resolved</p>
            <h2>34</h2>
          </div>
        </div>

      </div>


      {/* Filters */}

      <div className="panel alert-filter-panel">

        <div className="alert-filters">

          <input
            type="text"
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />


          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>


          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

      </div>


      {/* Alert Table */}

      <div className="panel alerts-list-panel">

        <div className="panel-header">

          <h3>Security Alerts</h3>

          <span>
            {filteredAlerts.length} alerts
          </span>

        </div>


        <div className="alerts-list">

          <div className="alert-list-row alert-list-header">

            <span>Alert</span>
            <span>Type</span>
            <span>Severity</span>
            <span>Status</span>
            <span>Time</span>

          </div>


          {filteredAlerts.map((alert) => (

            <div
              className="alert-list-row alert-clickable"
              key={alert.id}
              onClick={() => setSelectedAlert(alert)}
            >

              <div className="alert-name">

                <strong>{alert.title}</strong>

                <small>{alert.id}</small>

              </div>

              <span>{alert.type}</span>

              <span
                className={
                  alert.severity === "Critical"
                    ? "risk-critical"
                    : alert.severity === "High"
                    ? "risk-high"
                    : "risk-medium"
                }
              >
                {alert.severity}
              </span>

              <span className={`alert-state ${alert.status.toLowerCase()}`}>
                {alert.status}
              </span>

              <span className="alert-time">
                {alert.time}
              </span>

            </div>

          ))}


          {filteredAlerts.length === 0 && (

            <div className="no-alerts">
              No alerts match your filters.
            </div>

          )}

        </div>

      </div>


      {/* Alert Details */}

      {selectedAlert && (

        <div className="panel alert-details-panel">

          <div className="panel-header">

            <div>
              <h3>{selectedAlert.title}</h3>
              <span>{selectedAlert.id}</span>
            </div>

            <button
              className="close-alert"
              onClick={() => setSelectedAlert(null)}
            >
              ✕
            </button>

          </div>


          <div className="alert-detail-grid">

            <div>
              <span>Type</span>
              <strong>{selectedAlert.type}</strong>
            </div>

            <div>
              <span>Severity</span>

              <strong
                className={
                  selectedAlert.severity === "Critical"
                    ? "risk-critical"
                    : selectedAlert.severity === "High"
                    ? "risk-high"
                    : "risk-medium"
                }
              >
                {selectedAlert.severity}
              </strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{selectedAlert.status}</strong>
            </div>

            <div>
              <span>Source</span>
              <strong>{selectedAlert.source}</strong>
            </div>

          </div>


          <div className="alert-description">

            <span>Description</span>

            <p>
              {selectedAlert.description}
            </p>

          </div>

        </div>

      )}

    </div>
  );
}

export default Alerts;