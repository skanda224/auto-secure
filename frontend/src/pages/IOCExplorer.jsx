
import { useEffect, useState } from "react";
import API_BASE from "../api";

function IOCExplorer() {
  const [ioc, setIoc] = useState("");
  const [type, setType] = useState("IP Address");

  const [result, setResult] = useState(null);
  const [otxResult, setOtxResult] = useState(null);

  const [iocs, setIocs] = useState([]);
  const [otxHistory, setOtxHistory] = useState([]);

  const [loading, setLoading] = useState(false);
  const [otxLoading, setOtxLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [error, setError] = useState("");
  const [otxError, setOtxError] = useState("");

  // ==========================================
  // FETCH SAVED IOC RECORDS
  // ==========================================

  const fetchIOCs = async () => {
    try {
      setFetching(true);

      const response = await fetch(`${API_BASE}/api/iocs`);

      if (!response.ok) {
        throw new Error("Unable to retrieve IOC records");
      }

      const data = await response.json();
      setIocs(data.iocs || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to connect to backend");
    } finally {
      setFetching(false);
    }
  };

  // ==========================================
  // FETCH OTX LOOKUP HISTORY
  // ==========================================

  const fetchOTXHistory = async () => {
    try {
      setHistoryLoading(true);

      const response = await fetch(`${API_BASE}/api/otx/history`);

      if (!response.ok) {
        throw new Error("Unable to retrieve OTX history");
      }

      const data = await response.json();
      setOtxHistory(data.history || []);
    } catch (err) {
      setOtxError(err.message || "Unable to load OTX history");
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchIOCs();
    fetchOTXHistory();
  }, []);

  // ==========================================
  // REGISTER IOC IN DATABASE
  // ==========================================

  const analyzeIOC = async () => {
    if (!ioc.trim()) {
      setError("Please enter an indicator.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(`${API_BASE}/api/iocs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          value: ioc.trim(),
          type: type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "IOC registration failed");
      }

      setResult(data.ioc);
      await fetchIOCs();

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // ALIENVAULT OTX THREAT INTELLIGENCE LOOKUP
  // ==========================================

  const lookupOTX = async () => {
    if (!ioc.trim()) {
      setOtxError("Please enter an indicator to check.");
      return;
    }

    try {
      setOtxLoading(true);
      setOtxError("");
      setOtxResult(null);

      const response = await fetch(`${API_BASE}/api/otx/lookup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          value: ioc.trim(),
          type: type,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "OTX lookup failed");
      }

      setOtxResult(data.result);

      // Refresh saved lookup history
      await fetchOTXHistory();

    } catch (err) {
      setOtxError(err.message || "Unable to connect to OTX");
    } finally {
      setOtxLoading(false);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "Unknown";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown";
    }

    return parsedDate.toLocaleString();
  };

  // ==========================================
  // FORMAT OTX VALIDATION DETAILS
  // ==========================================

  const getValidationMessages = () => {
    const validation = otxResult?.details?.validation;

    if (!validation) return [];

    if (Array.isArray(validation)) {
      return validation.map((item) => {
        if (typeof item === "string") return item;
        return item.message || item.name || JSON.stringify(item);
      });
    }

    if (typeof validation === "object") {
      return [
        validation.message ||
        validation.name ||
        JSON.stringify(validation)
      ];
    }

    return [String(validation)];
  };

  // ==========================================
  // USER INTERFACE
  // ==========================================

  return (
    <div className="page ioc-page">

      <div className="page-header">
        <div>
          <h1>IOC Explorer</h1>
          <p>
            Analyze indicators of compromise using stored IOC records
            and AlienVault OTX threat intelligence.
          </p>
        </div>
      </div>

      {/* IOC SEARCH SECTION */}

      <div className="panel ioc-search-panel">

        <h3>Analyze Indicator</h3>

        <p className="panel-description">
          Enter an IP address, domain, URL, or file hash.
        </p>

        <div className="ioc-search">

          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setOtxResult(null);
              setResult(null);
            }}
            disabled={loading || otxLoading}
          >
            <option>IP Address</option>
            <option>Domain</option>
            <option>URL</option>
            <option>File Hash</option>
          </select>

          <input
            type="text"
            value={ioc}
            onChange={(e) => {
              setIoc(e.target.value);
              setOtxResult(null);
              setResult(null);
              setOtxError("");
            }}
            placeholder="Enter indicator..."
            disabled={loading || otxLoading}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading && !otxLoading) {
                lookupOTX();
              }
            }}
          />

          <button
            onClick={analyzeIOC}
            disabled={loading || otxLoading}
          >
            {loading ? "Saving..." : "Register IOC"}
          </button>

          <button
            onClick={lookupOTX}
            disabled={loading || otxLoading}
          >
            {otxLoading ? "Checking OTX..." : "Check OTX"}
          </button>

        </div>

        {error && (
          <p role="alert" style={{ color: "#ef4444", marginTop: "12px" }}>
            {error}
          </p>
        )}

        {otxError && (
          <p role="alert" style={{ color: "#ef4444", marginTop: "12px" }}>
            OTX Error: {otxError}
          </p>
        )}

      </div>

      {/* IOC REGISTRATION RESULT */}

      {result && (
        <div className="panel ioc-result">

          <div className="panel-header">
            <h3>IOC Registration Result</h3>

            <span className="result-badge">
              {result.status || "Registered"}
            </span>
          </div>

          <div className="ioc-details">

            <div className="ioc-detail">
              <span>Indicator</span>
              <strong>{result.value}</strong>
            </div>

            <div className="ioc-detail">
              <span>Type</span>
              <strong>{result.type}</strong>
            </div>

            <div className="ioc-detail">
              <span>Risk Level</span>
              <strong>{result.risk_level || "Unknown"}</strong>
            </div>

            <div className="ioc-detail">
              <span>Confidence</span>
              <strong>{result.confidence ?? "Not available"}</strong>
            </div>

          </div>

          <div className="analysis-message">
            <span>ℹ️</span>
            <div>
              <strong>IOC registration completed</strong>
              <p>
                The indicator has been submitted to the backend.
                Use Check OTX to retrieve external threat-intelligence
                information.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* ALIENVAULT OTX RESULT */}

      {otxResult && (
        <div className="panel ioc-result">

          <div className="panel-header">
            <h3>AlienVault OTX Intelligence</h3>

            <span className="result-badge">
              {otxResult.threat_status}
            </span>
          </div>

          <div className="ioc-details">

            <div className="ioc-detail">
              <span>Indicator</span>
              <strong>{otxResult.indicator}</strong>
            </div>

            <div className="ioc-detail">
              <span>Source</span>
              <strong>{otxResult.source}</strong>
            </div>

            <div className="ioc-detail">
              <span>OTX Pulse Reports</span>
              <strong>{otxResult.pulse_count ?? 0}</strong>
            </div>

            <div className="ioc-detail">
              <span>Reputation</span>
              <strong>{otxResult.reputation ?? "Not available"}</strong>
            </div>

            <div className="ioc-detail">
              <span>Country</span>
              <strong>{otxResult.country || "Not available"}</strong>
            </div>

            <div className="ioc-detail">
              <span>ASN</span>
              <strong>{otxResult.asn || "Not available"}</strong>
            </div>

          </div>

          {getValidationMessages().length > 0 && (
            <div className="analysis-message">
              <span>ℹ️</span>
              <div>
                <strong>OTX Validation Information</strong>

                {getValidationMessages().map((message, index) => (
                  <p key={index}>{message}</p>
                ))}
              </div>
            </div>
          )}

          <div className="analysis-message">
            <span>🛡️</span>
            <div>
              <strong>Threat Intelligence Interpretation</strong>
              <p>
                OTX returned {otxResult.pulse_count ?? 0} pulse reports
                for this indicator. Pulse reports are threat-intelligence
                references, not proof that an indicator is malicious.
                Review reputation, validation details, and the surrounding
                security context before making a threat decision.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* RECENT IOC RECORDS */}

      <div className="panel recent-iocs">

        <div className="panel-header">
          <h3>Recent Indicators</h3>
          <span>{iocs.length} saved indicators</span>
        </div>

        <div className="ioc-table">

          <div className="ioc-row ioc-table-header">
            <span>Indicator</span>
            <span>Type</span>
            <span>Risk</span>
            <span>Status</span>
          </div>

          {fetching ? (
            <div className="ioc-row">
              <span>Loading IOC records...</span>
            </div>
          ) : iocs.length === 0 ? (
            <div className="ioc-row">
              <span>No indicators registered yet.</span>
            </div>
          ) : (
            iocs.map((item) => (
              <div className="ioc-row" key={item.id}>
                <span>{item.indicator_value}</span>
                <span>{item.indicator_type}</span>
                <span>{item.risk_level || "Unknown"}</span>
                <span>{item.status || "Unverified"}</span>
              </div>
            ))
          )}

        </div>

      </div>

      {/* OTX LOOKUP HISTORY */}

      <div className="panel recent-iocs">

        <div className="panel-header">
          <h3>OTX Lookup History</h3>
          <span>{otxHistory.length} saved lookups</span>
        </div>

        <div className="ioc-table">

          <div className="ioc-row ioc-table-header">
            <span>Indicator</span>
            <span>Type</span>
            <span>Pulse Reports</span>
            <span>Threat Status</span>
          </div>

          {historyLoading ? (
            <div className="ioc-row">
              <span>Loading OTX history...</span>
            </div>
          ) : otxHistory.length === 0 ? (
            <div className="ioc-row">
              <span>No OTX lookups recorded yet.</span>
            </div>
          ) : (
            otxHistory.map((item) => (
              <div className="ioc-row" key={item.id}>
                <span>{item.indicator_value}</span>
                <span>{item.indicator_type}</span>
                <span>{item.pulse_count ?? 0}</span>
                <span>{item.threat_status || "Unknown"}</span>
                <span>{formatDate(item.checked_at)}</span>
              </div>
            ))
          )}

        </div>

      </div>

    </div>
  );
}

export default IOCExplorer;
