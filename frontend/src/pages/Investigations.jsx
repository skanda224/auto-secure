
import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

function Investigations() {
  const [investigations, setInvestigations] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [form, setForm] = useState({
    threat: "",
    severity: "medium",
    source_ip: "",
    reason: "",
    detection_method: "Manual",
  });

  const fetchInvestigations = useCallback(async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_BASE}/api/investigations`
      );

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }

      const data = await response.json();

      setInvestigations(data.investigations || []);
      setTotal(data.total_investigations ?? 0);
    } catch (err) {
      setError(err.message || "Unable to load investigations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvestigations();

    const interval = setInterval(fetchInvestigations, 15000);

    return () => clearInterval(interval);
  }, [fetchInvestigations]);

  const createInvestigation = async (e) => {
    e.preventDefault();

    if (!form.threat.trim()) {
      setError("Please enter a threat name.");
      return;
    }

    try {
      setCreating(true);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE}/api/investigations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...form,
            threat: form.threat.trim(),
            source_ip: form.source_ip.trim(),
            reason: form.reason.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create investigation.");
      }

      setSuccess("Investigation created successfully!");

      setForm({
        threat: "",
        severity: "medium",
        source_ip: "",
        reason: "",
        detection_method: "Manual",
      });

      await fetchInvestigations();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      setError("");
      setSuccess("");

      const response = await fetch(
        `${API_BASE}/api/investigations/${id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update investigation.");
      }

      setSuccess(`Investigation #${id} updated to ${status}.`);

      await fetchInvestigations();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString();
  };

  const getSeverityStyle = (severity) => {
    const value = (severity || "").toLowerCase();

    if (value === "critical") {
      return {
        background: "rgba(239, 68, 68, 0.15)",
        color: "#ef4444",
      };
    }

    if (value === "high") {
      return {
        background: "rgba(249, 115, 22, 0.15)",
        color: "#f97316",
      };
    }

    if (value === "medium") {
      return {
        background: "rgba(234, 179, 8, 0.15)",
        color: "#eab308",
      };
    }

    return {
      background: "rgba(34, 197, 94, 0.15)",
      color: "#22c55e",
    };
  };

  const cardStyle = {
    background: "var(--card-bg, #172033)",
    border: "1px solid var(--border-color, #2d3748)",
    borderRadius: "12px",
    padding: "20px",
    marginBottom: "20px",
  };

  const mutedText = {
    color: "var(--muted-text, #9ca3af)",
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 12px",
    borderRadius: "8px",
    border: "1px solid var(--border-color, #374151)",
    background: "var(--input-bg, #111827)",
    color: "var(--text-color, #ffffff)",
    outline: "none",
  };

  const buttonStyle = {
    padding: "10px 18px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: "600",
  };

  return (
    <div className="page-container">
      {/* PAGE HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "24px",
        }}
      >
        <div>
          <h1>Investigations</h1>
          <p style={mutedText}>
            Review, create, and manage security investigations.
          </p>
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchInvestigations();
          }}
          disabled={loading}
          style={buttonStyle}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* SUCCESS AND ERROR MESSAGES */}

      {error && (
        <div
          style={{
            ...cardStyle,
            color: "#ef4444",
            borderColor: "#ef4444",
          }}
        >
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div
          style={{
            ...cardStyle,
            color: "#22c55e",
            borderColor: "#22c55e",
          }}
        >
          <strong>Success:</strong> {success}
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <div style={cardStyle}>
          <p style={mutedText}>Total Investigations</p>
          <h2 style={{ fontSize: "30px", margin: "8px 0" }}>
            {total}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={mutedText}>Open Investigations</p>
          <h2 style={{ fontSize: "30px", margin: "8px 0" }}>
            {investigations.filter(
              (item) => item.status === "Open"
            ).length}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={mutedText}>Critical Investigations</p>
          <h2
            style={{
              fontSize: "30px",
              margin: "8px 0",
              color: "#ef4444",
            }}
          >
            {investigations.filter(
              (item) =>
                (item.severity || "").toLowerCase() === "critical"
            ).length}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={mutedText}>Closed Investigations</p>
          <h2
            style={{
              fontSize: "30px",
              margin: "8px 0",
              color: "#22c55e",
            }}
          >
            {investigations.filter(
              (item) => item.status === "Closed"
            ).length}
          </h2>
        </div>
      </div>

      {/* CREATE INVESTIGATION FORM */}

      <div style={cardStyle}>
        <h2 style={{ marginTop: 0 }}>Create Investigation</h2>

        <form
          onSubmit={createInvestigation}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
          }}
        >
          <div>
            <label>Threat Name *</label>
            <input
              style={inputStyle}
              placeholder="Example: Suspicious Login Activity"
              value={form.threat}
              onChange={(e) =>
                setForm({ ...form, threat: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label>Severity</label>
            <select
              style={inputStyle}
              value={form.severity}
              onChange={(e) =>
                setForm({ ...form, severity: e.target.value })
              }
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label>Source IP</label>
            <input
              style={inputStyle}
              placeholder="Example: 192.0.2.77"
              value={form.source_ip}
              onChange={(e) =>
                setForm({ ...form, source_ip: e.target.value })
              }
            />
          </div>

          <div>
            <label>Detection Method</label>
            <select
              style={inputStyle}
              value={form.detection_method}
              onChange={(e) =>
                setForm({
                  ...form,
                  detection_method: e.target.value,
                })
              }
            >
              <option value="Manual">Manual</option>
              <option value="Rule-based">Rule-based</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div style={{ gridColumn: "1 / -1" }}>
            <label>Investigation Reason</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "90px",
                resize: "vertical",
              }}
              placeholder="Describe why this investigation was created..."
              value={form.reason}
              onChange={(e) =>
                setForm({ ...form, reason: e.target.value })
              }
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={creating}
              style={{
                ...buttonStyle,
                opacity: creating ? 0.6 : 1,
              }}
            >
              {creating ? "Creating..." : "+ Create Investigation"}
            </button>
          </div>
        </form>
      </div>

      {/* INVESTIGATION RECORDS */}

      <div style={cardStyle}>
        <h2 style={{ marginTop: 0 }}>Investigation Records</h2>

        {loading && investigations.length === 0 ? (
          <p style={mutedText}>Loading investigations...</p>
        ) : investigations.length === 0 ? (
          <p style={mutedText}>No investigations found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                textAlign: "left",
                minWidth: "1000px",
              }}
            >
              <thead>
                <tr>
                  {[
                    "ID",
                    "Threat",
                    "Source IP",
                    "Severity",
                    "Method",
                    "Status",
                    "Created At",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "14px 12px",
                        borderBottom: "1px solid var(--border-color, #374151)",
                        ...mutedText,
                        fontSize: "13px",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {investigations.map((item) => (
                  <tr key={item.id}>
                    <td style={{ padding: "14px 12px" }}>
                      #{item.id}
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      <strong>{item.threat || "Unknown Threat"}</strong>
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      {item.source_ip || "N/A"}
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      <span
                        style={{
                          ...getSeverityStyle(item.severity),
                          padding: "5px 10px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        {(item.severity || "Unknown").toUpperCase()}
                      </span>
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      {item.detection_method || "N/A"}
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      <select
                        value={item.status || "Open"}
                        disabled={updatingId === item.id}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value)
                        }
                        style={{
                          ...inputStyle,
                          minWidth: "135px",
                          padding: "7px",
                        }}
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Closed">Closed</option>
                      </select>

                      {updatingId === item.id && (
                        <small style={mutedText}> Updating...</small>
                      )}
                    </td>

                    <td style={{ padding: "14px 12px" }}>
                      {formatDate(item.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* INVESTIGATION DETAILS */}

      {investigations.length > 0 && (
        <div style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>Investigation Details</h2>

          {investigations.map((item) => (
            <div
              key={item.id}
              style={{
                padding: "14px 0",
                borderBottom: "1px solid var(--border-color, #374151)",
              }}
            >
              <h3 style={{ margin: "0 0 8px" }}>
                #{item.id} — {item.threat}
              </h3>

              <p style={mutedText}>
                <strong>Severity:</strong>{" "}
                {(item.severity || "Unknown").toUpperCase()}
              </p>

              <p style={mutedText}>
                <strong>Status:</strong> {item.status || "Unknown"}
              </p>

              <p style={mutedText}>
                <strong>Reason:</strong>{" "}
                {item.reason || "No reason provided"}
              </p>

              <p style={mutedText}>
                <strong>Source IP:</strong> {item.source_ip || "N/A"}
              </p>

              <p style={mutedText}>
                <strong>Detection Method:</strong>{" "}
                {item.detection_method || "N/A"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Investigations;
