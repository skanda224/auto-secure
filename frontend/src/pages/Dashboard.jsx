function Dashboard() {
  const threatActivity = [
    { day: "Mon", value: 45 },
    { day: "Tue", value: 72 },
    { day: "Wed", value: 58 },
    { day: "Thu", value: 90 },
    { day: "Fri", value: 65 },
    { day: "Sat", value: 38 },
    { day: "Sun", value: 76 },
  ];

  const threatDistribution = [
    { name: "Malware", value: 38 },
    { name: "Phishing", value: 27 },
    { name: "Botnet", value: 19 },
    { name: "Suspicious IP", value: 16 },
  ];

  return (
    <div className="dashboard">

      {/* =========================
          DASHBOARD HEADER
      ========================= */}

      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Monitor threats and security activity</p>
      </div>


      {/* =========================
          STATISTICS CARDS
      ========================= */}

      <div className="stats-grid">

        <div className="stat-card">
          <span className="stat-icon">🔎</span>

          <div>
            <p>Total IOCs</p>
            <h2>1,248</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">⚠️</span>

          <div>
            <p>Active Threats</p>
            <h2>342</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🚨</span>

          <div>
            <p>Critical Threats</p>
            <h2>18</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🔔</span>

          <div>
            <p>Open Alerts</p>
            <h2>56</h2>
          </div>
        </div>

      </div>


      {/* =========================
          DASHBOARD PANELS
      ========================= */}

      <div className="dashboard-panels">


        {/* =========================
            THREAT ACTIVITY
        ========================= */}

        <div className="panel">

          <div className="panel-header">
            <h3>Threat Activity</h3>
            <span>Last 7 days</span>
          </div>


          <div className="activity-chart">

            {threatActivity.map((item) => (
              <div
                className="bar"
                key={item.day}
                style={{ height: `${item.value}%` }}
                title={`${item.day}: ${item.value} threats`}
              >
              </div>
            ))}

          </div>


          <div className="chart-labels">

            {threatActivity.map((item) => (
              <span key={item.day}>
                {item.day}
              </span>
            ))}

          </div>

        </div>


        {/* =========================
            THREAT DISTRIBUTION
        ========================= */}

        <div className="panel">

          <div className="panel-header">
            <h3>Threat Distribution</h3>
            <span>Current</span>
          </div>


          <div className="threat-list">

            {threatDistribution.map((item) => (

              <div
                className="threat-item"
                key={item.name}
              >

                <div>

                  <span className="threat-dot"></span>

                  <span>
                    {item.name}
                  </span>

                </div>


                <strong>
                  {item.value}%
                </strong>

              </div>

            ))}

          </div>

        </div>

      </div>


      {/* =========================
          RECENT ALERTS
      ========================= */}

      <div className="panel recent-alerts">

        <div className="panel-header">

          <h3>Recent Alerts</h3>

          <span>
            Latest security events
          </span>

        </div>


        <div className="alerts-table">


          {/* Table Header */}

          <div className="alert-row alert-header">

            <span>Threat</span>

            <span>Type</span>

            <span>Severity</span>

            <span>Status</span>

          </div>


          {/* Alert 1 */}

          <div className="alert-row">

            <span>
              Suspicious IP detected
            </span>

            <span>
              Network
            </span>

            <span className="severity high">
              High
            </span>

            <span className="alert-status">
              Open
            </span>

          </div>


          {/* Alert 2 */}

          <div className="alert-row">

            <span>
              Phishing URL detected
            </span>

            <span>
              Phishing
            </span>

            <span className="severity critical">
              Critical
            </span>

            <span className="alert-status">
              Open
            </span>

          </div>


          {/* Alert 3 */}

          <div className="alert-row">

            <span>
              Malware hash detected
            </span>

            <span>
              Malware
            </span>

            <span className="severity high">
              High
            </span>

            <span className="alert-status">
              Investigating
            </span>

          </div>


          {/* Alert 4 */}

          <div className="alert-row">

            <span>
              Unusual DNS activity
            </span>

            <span>
              DNS
            </span>

            <span className="severity medium">
              Medium
            </span>

            <span className="alert-status">
              Open
            </span>

          </div>


        </div>

      </div>

    </div>
  );
}

export default Dashboard;