
import { useCallback, useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";
const CACHE_DURATION = 60000;
const REFRESH_INTERVAL = 30000;

let investigationsCache = {
  investigations: [],
  total: 0,
  timestamp: 0,
  hasData: false,
};

let investigationsRequest = null;

async function getInvestigations() {
  if (investigationsRequest) {
    return investigationsRequest;
  }

  investigationsRequest = (async () => {
    const response = await fetch(`${API_BASE}/api/investigations`);

    if (!response.ok) {
      throw new Error(`Failed to load investigations (${response.status})`);
    }

    const data = await response.json();

    const records = Array.isArray(data.investigations)
      ? data.investigations
      : [];

    investigationsCache = {
      investigations: records,
      total: data.total_investigations ?? records.length,
      timestamp: Date.now(),
      hasData: true,
    };

    return investigationsCache;
  })();

  try {
    return await investigationsRequest;
  } finally {
    investigationsRequest = null;
  }
}

function Investigations() {
  const [investigations, setInvestigations] = useState(
    investigationsCache.investigations
  );
  const [total, setTotal] = useState(investigationsCache.total);

  const [loading, setLoading] = useState(
    !investigationsCache.hasData
  );
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [creating, setCreating] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [formData, setFormData] = useState({
    threat: "",
    source_ip: "",
    severity: "high",
    reason: "",
  });

  const [selectedInvestigation, setSelectedInvestigation] =
    useState(null);

  const fetchInvestigations = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      setError("");

      const data = await getInvestigations();

      setInvestigations(data.investigations);
      setTotal(data.total);
    } catch (err) {
      setError(err.message || "Unable to load investigations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const cacheIsFresh =
      investigationsCache.hasData &&
      Date.now() - investigationsCache.timestamp < CACHE_DURATION;

    if (!cacheIsFresh) {
      fetchInvestigations();
    }

    const interval = setInterval(() => {
      fetchInvestigations();
    }, REFRESH_INTERVAL);

    return () => clearInterval(interval);
  }, [fetchInvestigations]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateInvestigation = async (event) => {
    event.preventDefault();

    if (!formData.threat.trim() || !formData.source_ip.trim()) {
      setError("Threat name and source IP are required.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE}/api/investigations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not create investigation.");
      }

      investigationsCache.timestamp = 0;

      setFormData({
        threat: "",
        source_ip: "",
        severity: "high",
        reason: "",
      });

      setSuccess("Investigation created successfully.");

      await fetchInvestigations();
    } catch (err) {
      setError(err.message || "Failed to create investigation.");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateStatus = async (investigation) => {
    const newStatus =
      investigation.status?.toLowerCase() === "closed"
        ? "Open"
        : "Closed";

    setUpdatingId(investigation.id);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_BASE}/api/investigations/${investigation.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update investigation.");
      }

      investigationsCache.timestamp = 0;

      setSuccess(`Investigation marked as ${newStatus}.`);

      await fetchInvestigations();

      setSelectedInvestigation((previous) =>
        previous?.id === investigation.id
          ? { ...previous, status: newStatus }
          : previous
      );
    } catch (err) {
      setError(err.message || "Failed to update investigation.");
    } finally {
      setUpdatingId(null);
    }
  };

  const openCount = investigations.filter(
    (item) => item.status?.toLowerCase() !== "closed"
  ).length;

  const criticalCount = investigations.filter(
    (item) => item.severity?.toLowerCase() === "critical"
  ).length;

  const getSeverityClass = (severity) => {
    switch (severity?.toLowerCase()) {
      case "critical":
        return "critical";
      case "high":
        return "high";
      case "medium":
        return "medium";
      case "low":
        return "low";
      default:
        return "medium";
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleString();
  };

  return (
    <div className="investigations-page">
      <div className="page-header">
        <div>
          <h1>Security Investigations</h1>
          <p>
            Track, manage and investigate detected security threats.
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={() => fetchInvestigations(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      <div className="investigation-stats">
        <div className="stat-card">
          <h3>Total Investigations</h3>
          <p>{total}</p>
        </div>

        <div className="stat-card">
          <h3>Open Investigations</h3>
          <p>{openCount}</p>
        </div>

        <div className="stat-card">
          <h3>Critical Investigations</h3>
          <p>{criticalCount}</p>
        </div>

        <div className="stat-card">
          <h3>Closed Investigations</h3>
          <p>{investigations.length - openCount}</p>
        </div>
      </div>

      <div className="investigation-create-section">
        <h2>Create Investigation</h2>

        <form onSubmit={handleCreateInvestigation}>
          <div className="form-group">
            <label htmlFor="threat">Threat Name</label>
            <input
              id="threat"
              name="threat"
              type="text"
              value={formData.threat}
              onChange={handleInputChange}
              placeholder="Example: Brute Force Attack"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="source_ip">Source IP</label>
            <input
              id="source_ip"
              name="source_ip"
              type="text"
              value={formData.source_ip}
              onChange={handleInputChange}
              placeholder="Example: 192.0.2.56"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="severity">Severity</label>
            <select
              id="severity"
              name="severity"
              value={formData.severity}
              onChange={handleInputChange}
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Investigation Reason</label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              placeholder="Describe why this investigation is required..."
              rows="3"
            />
          </div>

          <button type="submit" disabled={creating}>
            {creating ? "Creating..." : "Create Investigation"}
          </button>
        </form>
      </div>

      <div className="investigation-records-section">
        <h2>Investigation Records</h2>

        {loading ? (
          <p>Loading investigations...</p>
        ) : investigations.length === 0 ? (
          <p>No investigations found.</p>
        ) : (
          <div className="table-responsive">
            <table className="investigations-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Threat</th>
                  <th>Source IP</th>
                  <th>Severity</th>
                  <th>Detection Method</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {investigations.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td>{item.threat || "Unknown"}</td>
                    <td>{item.source_ip || "N/A"}</td>

                    <td>
                      <span
                        className={`severity-badge ${getSeverityClass(
                          item.severity
                        )}`}
                      >
                        {item.severity || "Unknown"}
                      </span>
                    </td>

                    <td>{item.detection_method || "N/A"}</td>

                    <td>{item.status || "Open"}</td>

                    <td>{formatDate(item.created_at)}</td>

                    <td>
                      <button
                        type="button"
                        onClick={() => setSelectedInvestigation(item)}
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(item)}
                        disabled={updatingId === item.id}
                      >
                        {updatingId === item.id
                          ? "Updating..."
                          : item.status?.toLowerCase() === "closed"
                            ? "Reopen"
                            : "Close"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedInvestigation && (
        <div className="investigation-details-section">
          <div className="details-header">
            <h2>Investigation Details</h2>

            <button
              type="button"
              onClick={() => setSelectedInvestigation(null)}
            >
              Close Details
            </button>
          </div>

          <p>
            <strong>Investigation ID:</strong>{" "}
            #{selectedInvestigation.id}
          </p>

          <p>
            <strong>Threat:</strong>{" "}
            {selectedInvestigation.threat || "N/A"}
          </p>

          <p>
            <strong>Source IP:</strong>{" "}
            {selectedInvestigation.source_ip || "N/A"}
          </p>

          <p>
            <strong>Severity:</strong>{" "}
            {selectedInvestigation.severity || "N/A"}
          </p>

          <p>
            <strong>Detection Method:</strong>{" "}
            {selectedInvestigation.detection_method || "N/A"}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {selectedInvestigation.status || "Open"}
          </p>

          <p>
            <strong>Reason:</strong>{" "}
            {selectedInvestigation.reason || "No reason provided."}
          </p>

          <p>
            <strong>Created At:</strong>{" "}
            {formatDate(selectedInvestigation.created_at)}
          </p>
        </div>
      )}
    </div>
  );
}

export default Investigations;
