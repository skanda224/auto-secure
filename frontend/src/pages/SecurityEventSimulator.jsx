
import { useState } from "react";
import API_BASE from "../api";

function SecurityEventSimulator() {
  const [eventType, setEventType] = useState("suspicious_traffic");
  const [severity, setSeverity] = useState("medium");
  const [sourceIP, setSourceIP] = useState("192.0.2.123");
  const [description, setDescription] = useState(
    "Simulated suspicious network activity"
  );

  const [enableML, setEnableML] = useState(false);
  const [featuresJSON, setFeaturesJSON] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const simulateEvent = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const event = {
      timestamp: new Date().toISOString(),
      source_ip: sourceIP.trim(),
      event_type: eventType,
      severity,
      description: description.trim()
    };

    const payload = { event };

    if (enableML) {
      try {
        const features = JSON.parse(featuresJSON);

        if (
          !features ||
          typeof features !== "object" ||
          Array.isArray(features)
        ) {
          throw new Error("ML features must be a JSON object.");
        }

        payload.features = features;
      } catch (err) {
        setError(`Invalid ML features: ${err.message}`);
        setLoading(false);
        return;
      }
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/simulator/events`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Event simulation failed.");
      }

      setResult(data);
    } catch (err) {
      setError(
        err.message || "Unable to connect to the Auto-Secure backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEventType("suspicious_traffic");
    setSeverity("medium");
    setSourceIP("192.0.2.123");
    setDescription("Simulated suspicious network activity");
    setEnableML(false);
    setFeaturesJSON("");
    setResult(null);
    setError("");
  };

  const inputStyle = {
    width: "100%",
    padding: "11px 12px",
    borderRadius: "7px",
    border: "1px solid #374151",
    background: "#111827",
    color: "#f9fafb",
    fontSize: "14px",
    boxSizing: "border-box"
  };

  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    fontWeight: "600",
    fontSize: "14px",
    color: "#d1d5db"
  };

  const cardStyle = {
    background: "#1f2937",
    border: "1px solid #374151",
    borderRadius: "12px",
    padding: "22px",
    marginBottom: "20px"
  };

  const alert = result?.alert;
  const isBenign =
    alert?.threat === "Benign Network Activity";

  return (
    <div style={{ color: "#f9fafb" }}>

      {/* Page Header */}
      <div style={{ marginBottom: "25px" }}>
        <h1 style={{ marginBottom: "8px" }}>
          🧪 Security Event Simulator
        </h1>

        <p style={{ color: "#9ca3af", margin: 0 }}>
          Generate simulated security events and test
          Auto-Secure's threat detection engine.
        </p>
      </div>

      {/* Information */}
      <div
        style={{
          ...cardStyle,
          borderLeft: "4px solid #3b82f6"
        }}
      >
        <h3 style={{ marginTop: 0 }}>How it works</h3>

        <p style={{ color: "#d1d5db", lineHeight: 1.7 }}>
          Submit a simulated network event. Auto-Secure
          processes it using the hybrid detection engine,
          stores the event, and saves any detected threat
          alerts. Critical alerts can also trigger
          investigations and enabled automation workflows.
        </p>
      </div>

      {/* Event Form */}
      <form onSubmit={simulateEvent}>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>
            Security Event Details
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "20px"
            }}
          >

            <div>
              <label style={labelStyle}>
                Event Type
              </label>

              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                style={inputStyle}
              >
                <option value="suspicious_traffic">
                  Suspicious Traffic
                </option>

                <option value="brute_force">
                  Brute Force Attack
                </option>

                <option value="port_scan">
                  Port Scanning
                </option>

                <option value="failed_login">
                  Failed Login
                </option>

                <option value="normal_traffic">
                  Normal Traffic
                </option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>
                Severity
              </label>

              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                style={inputStyle}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>
                Source IP Address
              </label>

              <input
                type="text"
                value={sourceIP}
                onChange={(e) => setSourceIP(e.target.value)}
                placeholder="192.0.2.123"
                required
                style={inputStyle}
              />
            </div>

          </div>

          <div style={{ marginTop: "20px" }}>
            <label style={labelStyle}>
              Event Description
            </label>

            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the simulated security event"
              required
              rows={4}
              style={{
                ...inputStyle,
                resize: "vertical"
              }}
            />
          </div>
        </div>

        {/* Advanced ML Section */}
        <div style={cardStyle}>

          <h3 style={{ marginTop: 0 }}>
            Advanced ML Detection
          </h3>

          <p style={{ color: "#9ca3af", lineHeight: 1.6 }}>
            Optionally provide network-flow features for
            Random Forest, Decision Tree, and Logistic
            Regression predictions. The feature JSON must
            contain all required model features.
          </p>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              cursor: "pointer"
            }}
          >
            <input
              type="checkbox"
              checked={enableML}
              onChange={(e) => setEnableML(e.target.checked)}
            />

            Enable ML prediction
          </label>

          {enableML && (
            <div style={{ marginTop: "18px" }}>

              <label style={labelStyle}>
                Network Flow Features (JSON)
              </label>

              <textarea
                value={featuresJSON}
                onChange={(e) => setFeaturesJSON(e.target.value)}
                placeholder={'{\n  "Protocol": 6,\n  "Flow Duration": 1000\n}'}
                rows={10}
                style={{
                  ...inputStyle,
                  fontFamily: "monospace",
                  resize: "vertical"
                }}
              />

              <p style={{ color: "#fbbf24", fontSize: "13px" }}>
                All 77 numeric features expected by your
                trained models must be supplied. Partial
                feature sets will be rejected.
              </p>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "25px"
          }}
        >

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px 22px",
              border: "none",
              borderRadius: "7px",
              background: loading ? "#4b5563" : "#2563eb",
              color: "white",
              fontWeight: "600",
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            {loading ? "Processing Event..." : "▶ Simulate Event"}
          </button>

          <button
            type="button"
            onClick={resetForm}
            style={{
              padding: "12px 22px",
              border: "1px solid #4b5563",
              borderRadius: "7px",
              background: "#374151",
              color: "white",
              cursor: "pointer"
            }}
          >
            Reset
          </button>

        </div>

      </form>

      {/* Error */}
      {error && (
        <div
          style={{
            ...cardStyle,
            borderLeft: "4px solid #ef4444",
            color: "#fca5a5"
          }}
        >
          <strong>Simulation Failed</strong>
          <p>{error}</p>
        </div>
      )}

      {/* Result */}
      {result && (
        <div style={cardStyle}>

          <h2 style={{ marginTop: 0 }}>
            Simulation Result
          </h2>

          <p style={{ color: "#86efac" }}>
            ✓ {result.message}
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "12px",
              margin: "20px 0"
            }}
          >

            <div style={{
              background: "#111827",
              padding: "15px",
              borderRadius: "8px"
            }}>
              <small style={{ color: "#9ca3af" }}>
                Source IP
              </small>

              <h3>{result.event?.source_ip}</h3>
            </div>

            <div style={{
              background: "#111827",
              padding: "15px",
              borderRadius: "8px"
            }}>
              <small style={{ color: "#9ca3af" }}>
                Event Type
              </small>

              <h3>{result.event?.event_type}</h3>
            </div>

            <div style={{
              background: "#111827",
              padding: "15px",
              borderRadius: "8px"
            }}>
              <small style={{ color: "#9ca3af" }}>
                Severity
              </small>

              <h3>{result.event?.severity?.toUpperCase()}</h3>
            </div>

          </div>

          {alert ? (
            <div
              style={{
                background: "#111827",
                border: "1px solid #374151",
                borderRadius: "8px",
                padding: "18px",
                marginTop: "18px"
              }}
            >

              <h3>
                {isBenign ? "Benign Activity" : "Threat Detected"}
              </h3>

              <p>
                <strong>Threat:</strong> {alert.threat}
              </p>

              <p>
                <strong>Detection Method:</strong>{" "}
                {alert.detection_method || "Not specified"}
              </p>

              <p>
                <strong>Severity:</strong> {alert.severity}
              </p>

              <p>
                <strong>Reason:</strong> {alert.reason}
              </p>

              {alert.model_agreement && (
                <p>
                  <strong>Model Agreement:</strong>{" "}
                  {alert.model_agreement}
                </p>
              )}

            </div>
          ) : (
            <p style={{ color: "#86efac" }}>
              No threat detected for this event.
            </p>
          )}

          {/* Automations */}
          <div style={{ marginTop: "22px" }}>

            <h3>Automation Results</h3>

            {result.automations?.length > 0 ? (
              result.automations.map((item, index) => (
                <p key={index}>
                  {item.workflow}: {item.status}
                </p>
              ))
            ) : (
              <p style={{ color: "#9ca3af" }}>
                No automation workflows were triggered.
              </p>
            )}

          </div>

          {/* Investigation */}
          {result.investigation && (
            <div style={{ marginTop: "20px" }}>
              <h3>Investigation Created</h3>

              <pre
                style={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                  background: "#111827",
                  padding: "15px",
                  borderRadius: "8px"
                }}
              >
                {JSON.stringify(result.investigation, null, 2)}
              </pre>
            </div>
          )}

        </div>
      )}

    </div>
  );
}

export default SecurityEventSimulator;
