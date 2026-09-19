function Analytics() {
  const monthlyThreats = [
    { month: "Jan", value: 42 },
    { month: "Feb", value: 58 },
    { month: "Mar", value: 51 },
    { month: "Apr", value: 73 },
    { month: "May", value: 65 },
    { month: "Jun", value: 88 },
    { month: "Jul", value: 76 },
    { month: "Aug", value: 94 },
  ];

  const threatTypes = [
    { name: "Malware", value: 38 },
    { name: "Phishing", value: 27 },
    { name: "Botnet", value: 19 },
    { name: "Suspicious IP", value: 16 },
  ];

  return (
    <div className="page analytics-page">

      {/* Header */}

      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>
            Analyze threat trends and security intelligence over time.
          </p>
        </div>
      </div>


      {/* Overview Cards */}

      <div className="stats-grid analytics-stats">

        <div className="stat-card">
          <span className="stat-icon">📈</span>

          <div>
            <p>Total Threats</p>
            <h2>1,842</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🔎</span>

          <div>
            <p>IOCs Analyzed</p>
            <h2>5,624</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🚨</span>

          <div>
            <p>Critical Events</p>
            <h2>127</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🛡️</span>

          <div>
            <p>Threats Blocked</p>
            <h2>936</h2>
          </div>
        </div>

      </div>


      {/* Charts */}

      <div className="analytics-panels">

        {/* Threat Trend */}

        <div className="panel">

          <div className="panel-header">
            <h3>Threat Trend</h3>
            <span>Last 8 months</span>
          </div>


          <div className="analytics-chart">

            {monthlyThreats.map((item) => (

              <div className="analytics-bar-container" key={item.month}>

                <div
                  className="analytics-bar"
                  style={{ height: `${item.value}%` }}
                  title={`${item.month}: ${item.value} threats`}
                ></div>

                <span>{item.month}</span>

              </div>

            ))}

          </div>

        </div>


        {/* Threat Types */}

        <div className="panel">

          <div className="panel-header">
            <h3>Threat Types</h3>
            <span>Distribution</span>
          </div>


          <div className="analytics-threat-list">

            {threatTypes.map((item) => (

              <div
                className="analytics-threat-item"
                key={item.name}
              >

                <div className="analytics-threat-name">

                  <span className="threat-dot"></span>

                  <span>{item.name}</span>

                </div>

                <div className="analytics-progress-container">

                  <div
                    className="analytics-progress"
                    style={{ width: `${item.value}%` }}
                  ></div>

                </div>

                <strong>{item.value}%</strong>

              </div>

            ))}

          </div>

        </div>

      </div>


      {/* Security Summary */}

      <div className="panel analytics-summary">

        <div className="panel-header">

          <h3>Security Summary</h3>

          <span>Current analysis</span>

        </div>


        <div className="summary-grid">

          <div className="summary-item">
            <span>Threat Detection Rate</span>
            <strong>94.2%</strong>
          </div>

          <div className="summary-item">
            <span>False Positive Rate</span>
            <strong>4.8%</strong>
          </div>

          <div className="summary-item">
            <span>Average Response Time</span>
            <strong>2.4 min</strong>
          </div>

          <div className="summary-item">
            <span>Active Intelligence Sources</span>
            <strong>12</strong>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Analytics;