
import { useEffect, useState } from "react";
import API_BASE from "../api";

let automationCache = {
  data: null,
  timestamp: 0,
};

const CACHE_DURATION = 15000;

function Automation() {
  const cached = automationCache.data;

  const [automations, setAutomations] = useState(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAutomations = async (force = false) => {
    const cacheIsFresh =
      automationCache.data &&
      Date.now() - automationCache.timestamp < CACHE_DURATION;

    if (!force && cacheIsFresh) {
      setAutomations(automationCache.data);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/api/automations`);

      if (!response.ok) {
        throw new Error("Failed to load automations");
      }

      const data = await response.json();
      const newAutomations = data.automations || [];

      automationCache = {
        data: newAutomations,
        timestamp: Date.now(),
      };

      setAutomations(newAutomations);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAutomations();

    const interval = setInterval(() => {
      fetchAutomations(true);
    }, CACHE_DURATION);

    return () => clearInterval(interval);
  }, []);

  const toggleAutomation = async (id, currentStatus) => {
    try {
      setUpdatingId(id);
      setError("");

      const response = await fetch(`${API_BASE}/api/automations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          enabled: !currentStatus,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update automation");
      }

      await fetchAutomations(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const activeCount = automations.filter(
    (automation) => Boolean(automation.enabled)
  ).length;

  return (
    <div className="page automation-page">

      <div className="page-header">
        <div>
          <h1>Automation</h1>
          <p>
            Automate threat detection, enrichment, and security response.
          </p>
        </div>
      </div>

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
            <p>Recorded Executions</p>
            <h2>
              {automations.reduce(
                (total, item) => total + Number(item.execution_count || 0),
                0
              )}
            </h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">⏱️</span>
          <div>
            <p>Last Execution</p>
            <h2>
              {automations.some((item) => item.last_executed_at)
                ? "Recorded"
                : "None"}
            </h2>
          </div>
        </div>

      </div>

      <div className="panel automation-panel">

        <div className="panel-header">
          <h3>Security Automations</h3>
          <span>{activeCount} active workflows</span>
        </div>

        {loading ? (
          <p>Loading automations...</p>
        ) : error && automations.length === 0 ? (
          <p>{error}</p>
        ) : (
          <div className="automation-list">

            {automations.map((automation) => (

              <div className="automation-card" key={automation.id}>

                <div className="automation-icon">⚡</div>

                <div className="automation-info">

                  <div className="automation-title">
                    <strong>{automation.name}</strong>

                    <span
                      className={
                        Boolean(automation.enabled)
                          ? "automation-status active"
                          : "automation-status disabled"
                      }
                    >
                      {Boolean(automation.enabled) ? "Active" : "Disabled"}
                    </span>
                  </div>

                  <p>{automation.description}</p>

                  <div className="automation-flow">
                    <span>
                      Trigger: <strong>{automation.trigger_condition}</strong>
                    </span>

                    <span className="flow-arrow">→</span>

                    <span>
                      Action: <strong>{automation.action}</strong>
                    </span>
                  </div>

                </div>

                <button
                  className={`automation-toggle ${
                    Boolean(automation.enabled) ? "enabled" : ""
                  }`}
                  onClick={() =>
                    toggleAutomation(
                      automation.id,
                      Boolean(automation.enabled)
                    )
                  }
                  disabled={updatingId === automation.id}
                  aria-label={`Toggle ${automation.name}`}
                >
                  <span></span>
                </button>

              </div>

            ))}

          </div>
        )}

        {error && automations.length > 0 && (
          <p>{error}</p>
        )}

      </div>

      <div className="panel agentic-panel">

        <div className="panel-header">
          <h3>🤖 Agentic Security Engine</h3>
          <span>Prototype</span>
        </div>

        <div className="agentic-content">

          <div className="agentic-icon">🧠</div>

          <div>

            <h3>Autonomous Threat Investigation</h3>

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
