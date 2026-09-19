import { useState } from "react";

function Automation() {
  const [automations, setAutomations] = useState([
    {
      id: 1,
      name: "IOC Enrichment",
      description: "Automatically enrich newly detected indicators.",
      trigger: "New IOC detected",
      action: "Threat Intelligence Lookup",
      enabled: true,
    },
    {
      id: 2,
      name: "Critical Alert Response",
      description: "Automatically process critical security alerts.",
      trigger: "Critical alert",
      action: "Create Investigation",
      enabled: true,
    },
    {
      id: 3,
      name: "Phishing Analysis",
      description: "Analyze suspicious URLs and phishing indicators.",
      trigger: "Suspicious URL",
      action: "Phishing Analyzer",
      enabled: false,
    },
    {
      id: 4,
      name: "Threat Notification",
      description: "Send notifications when high-risk threats are detected.",
      trigger: "High risk detected",
      action: "Generate Alert",
      enabled: true,
    },
  ]);

  const toggleAutomation = (id) => {
    setAutomations((current) =>
      current.map((automation) =>
        automation.id === id
          ? { ...automation, enabled: !automation.enabled }
          : automation
      )
    );
  };

  const activeCount = automations.filter(
    (automation) => automation.enabled
  ).length;

  return (
    <div className="page automation-page">

      {/* Header */}

      <div className="page-header">
        <div>
          <h1>Automation</h1>
          <p>
            Automate threat detection, enrichment, and security response.
          </p>
        </div>
      </div>


      {/* Statistics */}

      <div className="stats-grid automation-stats">

        <div className="stat-card">
          <span className="stat-icon">⚙️</span>

          <div>
            <p>Total Automations</p>
            <h2>{automations.length}</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🟢</span>

          <div>
            <p>Active</p>
            <h2>{activeCount}</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">🤖</span>

          <div>
            <p>Automated Actions</p>
            <h2>284</h2>
          </div>
        </div>


        <div className="stat-card">
          <span className="stat-icon">⏱️</span>

          <div>
            <p>Last Execution</p>
            <h2>2m</h2>
          </div>
        </div>

      </div>


      {/* Automation List */}

      <div className="panel automation-panel">

        <div className="panel-header">

          <h3>Security Automations</h3>

          <span>
            {activeCount} active workflows
          </span>

        </div>


        <div className="automation-list">

          {automations.map((automation) => (

            <div
              className="automation-card"
              key={automation.id}
            >

              <div className="automation-icon">
                ⚡
              </div>


              <div className="automation-info">

                <div className="automation-title">

                  <strong>
                    {automation.name}
                  </strong>

                  <span
                    className={
                      automation.enabled
                        ? "automation-status active"
                        : "automation-status disabled"
                    }
                  >
                    {automation.enabled ? "Active" : "Disabled"}
                  </span>

                </div>


                <p>
                  {automation.description}
                </p>


                <div className="automation-flow">

                  <span>
                    Trigger: <strong>{automation.trigger}</strong>
                  </span>

                  <span className="flow-arrow">
                    →
                  </span>

                  <span>
                    Action: <strong>{automation.action}</strong>
                  </span>

                </div>

              </div>


              <button
                className={`automation-toggle ${
                  automation.enabled ? "enabled" : ""
                }`}
                onClick={() => toggleAutomation(automation.id)}
              >
                <span></span>
              </button>

            </div>

          ))}

        </div>

      </div>


      {/* Agentic AI Section */}

      <div className="panel agentic-panel">

        <div className="panel-header">

          <h3>🤖 Agentic Security Engine</h3>

          <span>Prototype</span>

        </div>


        <div className="agentic-content">

          <div className="agentic-icon">
            🧠
          </div>

          <div>

            <h3>
              Autonomous Threat Investigation
            </h3>

            <p>
              The future version of this platform will use an AI agent
              to automatically investigate suspicious indicators,
              enrich threat intelligence, correlate security events,
              and recommend response actions.
            </p>

            <div className="agent-flow">

              <span>IOC Detected</span>

              <span>→</span>

              <span>AI Agent</span>

              <span>→</span>

              <span>Enrichment</span>

              <span>→</span>

              <span>Risk Analysis</span>

              <span>→</span>

              <span>Alert</span>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Automation;