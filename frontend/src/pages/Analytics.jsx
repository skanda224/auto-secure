
import { useEffect, useState } from "react";
import API_BASE from "../api";

// Analytics cache survives route navigation.
let analyticsCache = {
  data: null,
  timestamp: 0,
};

function Analytics() {
  const cached = analyticsCache.data;

  const [totalEvents, setTotalEvents] = useState(
    cached?.totalEvents ?? 0
  );
  const [alerts, setAlerts] = useState(cached?.alerts ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState("");

  useEffect(() => {
    const CACHE_DURATION = 15000;

    const fetchAnalytics = async () => {
      try {
        const [eventsResponse, alertsResponse] = await Promise.all([
          fetch(`${API_BASE}/api/events`),
          fetch(`${API_BASE}/api/saved-alerts`),
        ]);

        if (!eventsResponse.ok || !alertsResponse.ok) {
          throw new Error("Unable to retrieve analytics data");
        }

        const eventsData = await eventsResponse.json();
        const alertsData = await alertsResponse.json();

        const newData = {
          totalEvents: eventsData.total_events ?? 0,
          alerts: alertsData.alerts ?? [],
        };

        analyticsCache = {
          data: newData,
          timestamp: Date.now(),
        };

        setTotalEvents(newData.totalEvents);
        setAlerts(newData.alerts);
        setError("");
      } catch (err) {
        setError(err.message || "Backend connection failed");
      } finally {
        setLoading(false);
      }
    };

    const cacheIsFresh =
      analyticsCache.data !== null &&
      Date.now() - analyticsCache.timestamp < CACHE_DURATION;

    if (!cacheIsFresh) {
      fetchAnalytics();
    }

    const interval = setInterval(fetchAnalytics, CACHE_DURATION);

    return () => clearInterval(interval);
  }, []);

  const getCount = (severity) =>
    alerts.filter(
      (alert) => alert.severity?.toLowerCase() === severity.toLowerCase()
    ).length;

  const criticalCount = getCount("critical");
  const highCount = getCount("high");
  const mediumCount = getCount("medium");
  const lowCount = getCount("low");

  const mlCount = alerts.filter(
    (alert) => alert.detection_method === "Machine Learning"
  ).length;

  const ruleCount = alerts.filter(
    (alert) => alert.detection_method === "Rule-based"
  ).length;

  const hybridCount = alerts.filter(
    (alert) => alert.detection_method === "Hybrid Detection"
  ).length;

  const otherCount = alerts.filter(
    (alert) =>
      !["Machine Learning", "Rule-based", "Hybrid Detection"].includes(
        alert.detection_method
      )
  ).length;

  const severityData = [
    { name: "Critical", value: criticalCount },
    { name: "High", value: highCount },
    { name: "Medium", value: mediumCount },
    { name: "Low", value: lowCount },
  ];

  const detectionData = [
    { name: "Rule-based", value: ruleCount },
    { name: "Machine Learning", value: mlCount },
    { name: "Hybrid Detection", value: hybridCount },
    { name: "Other", value: otherCount },
  ];

  const maxSeverity = Math.max(
    ...severityData.map((item) => item.value),
    1
  );

  const getPercentage = (count) =>
    alerts.length === 0
      ? "0.0"
      : ((count / alerts.length) * 100).toFixed(1);

  const alertRate =
    totalEvents === 0
      ? "0.0"
      : ((alerts.length / totalEvents) * 100).toFixed(1);

  return (
    <div className="page analytics-page">
      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Analyze threat trends and security intelligence.</p>
        </div>
      </div>

      {error && <p className="no-alerts">{error}</p>}

      <div className="stats-grid analytics-stats">
        <div className="stat-card">
          <span className="stat-icon">📈</span>
          <div>
            <p>Total Events</p>
            <h2>{loading ? "..." : totalEvents}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🔎</span>
          <div>
            <p>Saved Alerts</p>
            <h2>{loading ? "..." : alerts.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🚨</span>
          <div>
            <p>Critical Alerts</p>
            <h2>{loading ? "..." : criticalCount}</h2>
          </div>
        </div>

        <div className="stat-card">
          <span className="stat-icon">🛡️</span>
          <div>
            <p>ML Detections</p>
            <h2>{loading ? "..." : mlCount}</h2>
          </div>
        </div>
      </div>

      <div className="analytics-panels">
        <div className="panel">
          <div className="panel-header">
            <h3>Severity Distribution</h3>
            <span>Saved alerts</span>
          </div>

          <div className="analytics-chart">
            {severityData.map((item) => (
              <div className="analytics-bar-container" key={item.name}>
                <div
                  className="analytics-bar"
                  style={{
                    height: `${(item.value / maxSeverity) * 100}%`,
                  }}
                  title={`${item.name}: ${item.value} alerts`}
                ></div>
                <span>{item.name}</span>
                <small>{item.value}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Detection Methods</h3>
            <span>Saved alerts</span>
          </div>

          <div className="analytics-threat-list">
            {detectionData.map((item) => (
              <div className="analytics-threat-item" key={item.name}>
                <div className="analytics-threat-name">
                  <span className="threat-dot"></span>
                  <span>{item.name}</span>
                </div>

                <div className="analytics-progress-container">
                  <div
                    className="analytics-progress"
                    style={{
                      width: `${getPercentage(item.value)}%`,
                    }}
                  ></div>
                </div>

                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel analytics-summary">
        <div className="panel-header">
          <h3>Security Summary</h3>
          <span>Calculated from backend records</span>
        </div>

        <div className="summary-grid">
          <div className="summary-item">
            <span>Critical Alert Share</span>
            <strong>
              {loading ? "..." : `${getPercentage(criticalCount)}%`}
            </strong>
          </div>

          <div className="summary-item">
            <span>High Alert Share</span>
            <strong>
              {loading ? "..." : `${getPercentage(highCount)}%`}
            </strong>
          </div>

          <div className="summary-item">
            <span>ML Alert Share</span>
            <strong>
              {loading ? "..." : `${getPercentage(mlCount)}%`}
            </strong>
          </div>

          <div className="summary-item">
            <span>Hybrid Detections</span>
            <strong>{loading ? "..." : hybridCount}</strong>
          </div>

          <div className="summary-item">
            <span>Alerts per 100 Events</span>
            <strong>{loading ? "..." : alertRate}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
