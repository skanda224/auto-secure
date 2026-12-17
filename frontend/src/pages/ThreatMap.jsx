
import { useCallback, useEffect, useRef, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const REQUEST_TIMEOUT = 12000;
const CACHE_DURATION = 60000;
const REFRESH_INTERVAL = 60000;

// Shared cache survives navigation between pages.
let threatMapCache = {
  events: [],
  alerts: [],
  timestamp: 0,
  hasData: false,
};

// Shared request prevents duplicate initial requests.
let activeRequest = null;

function getLocationStatus(ip) {
  if (!ip) return "Unknown";

  if (
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    /^172\.(1[6-9]|2[0-9]|3[01])\./.test(ip)
  ) {
    return "Private IP";
  }

  const reservedRanges = [
    /^192\.0\.2\./,
    /^198\.51\.100\./,
    /^203\.0\.113\./,
    /^127\./,
  ];

  if (reservedRanges.some((range) => range.test(ip))) {
    return "Reserved / Test IP";
  }

  return "Geolocation not available";
}

async function fetchWithTimeout(url) {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT
  );

  try {
    const response = await fetch(url, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Request timed out after 12 seconds.");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function getThreatData() {
  if (!activeRequest) {
    activeRequest = Promise.allSettled([
      fetchWithTimeout(`${API_BASE}/api/events`),
      fetchWithTimeout(`${API_BASE}/api/saved-alerts`),
    ]).finally(() => {
      activeRequest = null;
    });
  }

  return activeRequest;
}

function ThreatMap() {
  const [events, setEvents] = useState(threatMapCache.events);
  const [alerts, setAlerts] = useState(threatMapCache.alerts);
  const [selectedThreat, setSelectedThreat] = useState(null);

  const [loading, setLoading] = useState(
    !threatMapCache.hasData
  );

  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const mountedRef = useRef(false);

  const fetchThreatData = useCallback(async (manual = false) => {
    if (manual) {
      setRefreshing(true);
    }

    try {
      const results = await getThreatData();

      const errors = [];

      let updatedEvents = threatMapCache.events;
      let updatedAlerts = threatMapCache.alerts;

      if (results[0].status === "fulfilled") {
        updatedEvents = results[0].value.events || [];
      } else {
        errors.push(
          `Events: ${results[0].reason.message || "Request failed"}`
        );
      }

      if (results[1].status === "fulfilled") {
        updatedAlerts = results[1].value.alerts || [];
      } else {
        errors.push(
          `Saved alerts: ${results[1].reason.message || "Request failed"}`
        );
      }

      if (results.some((result) => result.status === "fulfilled")) {
        threatMapCache = {
          events: updatedEvents,
          alerts: updatedAlerts,
          timestamp: Date.now(),
          hasData: true,
        };
      }

      if (!mountedRef.current) return;

      setEvents(updatedEvents);
      setAlerts(updatedAlerts);
      setError(errors.join(" | "));
    } catch (err) {
      if (mountedRef.current) {
        setError(err.message || "Unable to load threat data.");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    const cacheIsFresh =
      threatMapCache.hasData &&
      Date.now() - threatMapCache.timestamp < CACHE_DURATION;

    if (!cacheIsFresh) {
      fetchThreatData();
    }

    const interval = setInterval(() => {
      fetchThreatData();
    }, REFRESH_INTERVAL);

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, [fetchThreatData]);

  const criticalCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "critical"
  ).length;

  const highCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "high"
  ).length;

  const mediumCount = alerts.filter(
    (alert) => alert.severity?.toLowerCase() === "medium"
  ).length;

  const ruleCount = alerts.filter(
    (alert) => alert.detection_method === "Rule-based"
  ).length;

  const mlCount = alerts.filter(
    (alert) => alert.detection_method === "Machine Learning"
  ).length;

  const getSeverityClass = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "risk-critical";
      case "high":
        return "risk-high";
      case "medium":
        return "risk-medium";
      default:
        return "";
    }
  };

  const formatDate = (date) => {
    if (!date) return "Unknown";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "Unknown"
      : parsed.toLocaleString();
  };

  return (
    <div className="page threat-map-page">

      <div className="page-header">
        <div>
          <h1>Threat Map</h1>
          <p>
            Monitor security events, detected threats and source IP activity.
          </p>
        </div>

        <button
          onClick={() => fetchThreatData(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {error && (
        <div className="panel">
          <p className="risk-critical">{error}</p>
          <p>
            Successfully loaded data remains available.
            Check your backend connection for the failed request.
          </p>
        </div>
      )}

      {loading ? (
        <div className="panel">
          Loading threat intelligence data...
          <p>
            Waiting for backend responses (maximum 12 seconds per request).
          </p>
        </div>
      ) : (
        <>

          {/* Threat Statistics */}

          <div className="stats-grid">

            <div className="stat-card">
              <span>Total Events</span>
              <h2>{events.length}</h2>
            </div>

            <div className="stat-card">
              <span>Saved Alerts</span>
              <h2>{alerts.length}</h2>
            </div>

            <div className="stat-card">
              <span>Critical Alerts</span>
              <h2 className="risk-critical">{criticalCount}</h2>
            </div>

            <div className="stat-card">
              <span>High Alerts</span>
              <h2 className="risk-high">{highCount}</h2>
            </div>

          </div>

          {/* Threat Activity Panel */}

          <div className="panel threat-map-panel">

            <div className="panel-header">
              <h3>Global Threat Activity</h3>
              <span>
                {error ? "Partially Connected" : "Backend Connected"}
              </span>
            </div>

            <div className="world-map">

              <div className="map-grid"></div>

              <div className="map-title">
                AUTO-SECURE THREAT MONITOR
              </div>

              <div className="map-message">
                <div className="map-message-icon">
                  🌍 LIVE DATA REFRESHES EVERY 60 SECONDS
                </div>
              </div>

            </div>

            <div className="threat-details">

              <div>
                <span>Critical</span>
                <strong className="risk-critical">
                  {criticalCount}
                </strong>
              </div>

              <div>
                <span>High</span>
                <strong className="risk-high">
                  {highCount}
                </strong>
              </div>

              <div>
                <span>Medium</span>
                <strong className="risk-medium">
                  {mediumCount}
                </strong>
              </div>

              <div>
                <span>Rule-based</span>
                <strong>{ruleCount}</strong>
              </div>

              <div>
                <span>Machine Learning</span>
                <strong>{mlCount}</strong>
              </div>

            </div>

          </div>

          {/* Security Events */}

          <div className="panel threat-sources">

            <div className="panel-header">
              <h3>Recent Security Events</h3>
              <span>{events.length} Events</span>
            </div>

            {events.length === 0 ? (
              <p>No security events available.</p>
            ) : (
              <div className="threat-source-table">

                <div className="threat-source-row threat-source-header">
                  <span>Source IP</span>
                  <span>Event Type</span>
                  <span>Severity</span>
                  <span>Location Status</span>
                </div>

                {events.map((event) => (
                  <div
                    className="threat-source-row"
                    key={event.id}
                    onClick={() =>
                      setSelectedThreat({
                        ...event,
                        recordType: "Security Event",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  >
                    <span>{event.source_ip || "Unknown"}</span>
                    <span>{event.event_type || "Unknown"}</span>
                    <span className={getSeverityClass(event.severity)}>
                      {event.severity || "Unknown"}
                    </span>
                    <span>{getLocationStatus(event.source_ip)}</span>
                  </div>
                ))}

              </div>
            )}

          </div>

          {/* Saved Alerts */}

          <div className="panel threat-sources">

            <div className="panel-header">
              <h3>Detected Threat Alerts</h3>
              <span>{alerts.length} Alerts</span>
            </div>

            {alerts.length === 0 ? (
              <p>No saved alerts available.</p>
            ) : (
              <div className="threat-source-table">

                <div className="threat-source-row threat-source-header">
                  <span>Source IP</span>
                  <span>Threat</span>
                  <span>Severity</span>
                  <span>Detection</span>
                </div>

                {alerts.map((alert) => (
                  <div
                    className="threat-source-row"
                    key={alert.id}
                    onClick={() =>
                      setSelectedThreat({
                        ...alert,
                        recordType: "Threat Alert",
                      })
                    }
                    style={{ cursor: "pointer" }}
                  >
                    <span>{alert.source_ip || "Unknown"}</span>
                    <span>{alert.threat || "Unknown"}</span>
                    <span className={getSeverityClass(alert.severity)}>
                      {alert.severity || "Unknown"}
                    </span>
                    <span>{alert.detection_method || "Unknown"}</span>
                  </div>
                ))}

              </div>
            )}

          </div>

          {/* Selected Event Details */}

          {selectedThreat && (
            <div className="panel selected-threat">

              <div className="panel-header">
                <h3>{selectedThreat.recordType} Details</h3>

                <button
                  className="close-threat"
                  onClick={() => setSelectedThreat(null)}
                >
                  ✕
                </button>
              </div>

              <div className="threat-details">

                <div>
                  <span>Source IP</span>
                  <strong>{selectedThreat.source_ip || "Unknown"}</strong>
                </div>

                <div>
                  <span>Location Status</span>
                  <strong>
                    {getLocationStatus(selectedThreat.source_ip)}
                  </strong>
                </div>

                <div>
                  <span>Event / Threat</span>
                  <strong>
                    {selectedThreat.event_type ||
                      selectedThreat.threat ||
                      "Unknown"}
                  </strong>
                </div>

                <div>
                  <span>Severity</span>
                  <strong className={getSeverityClass(selectedThreat.severity)}>
                    {selectedThreat.severity || "Unknown"}
                  </strong>
                </div>

                <div>
                  <span>Detection Method</span>
                  <strong>
                    {selectedThreat.detection_method || "Rule-based event"}
                  </strong>
                </div>

                <div>
                  <span>Time</span>
                  <strong>
                    {formatDate(
                      selectedThreat.detected_at ||
                      selectedThreat.timestamp ||
                      selectedThreat.created_at
                    )}
                  </strong>
                </div>

                <div>
                  <span>Description</span>
                  <strong>
                    {selectedThreat.reason ||
                      selectedThreat.description ||
                      "No description available"}
                  </strong>
                </div>

              </div>

            </div>
          )}

        </>
      )}

    </div>
  );
}

export default ThreatMap;
