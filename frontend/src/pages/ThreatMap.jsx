import { useState } from "react";

function ThreatMap() {
  const [selectedThreat, setSelectedThreat] = useState(null);

  const threats = [
    {
      country: "United States",
      code: "US",
      threats: 128,
      severity: "High",
    },
    {
      country: "Russia",
      code: "RU",
      threats: 96,
      severity: "Critical",
    },
    {
      country: "China",
      code: "CN",
      threats: 84,
      severity: "High",
    },
    {
      country: "India",
      code: "IN",
      threats: 62,
      severity: "Medium",
    },
    {
      country: "Germany",
      code: "DE",
      threats: 47,
      severity: "Medium",
    },
  ];

  return (
    <div className="page threat-map-page">

      {/* Header */}

      <div className="page-header">
        <div>
          <h1>Threat Map</h1>
          <p>
            Monitor global threat activity and identify high-risk regions.
          </p>
        </div>
      </div>


      {/* Main Map */}

      <div className="panel threat-map-panel">

        <div className="panel-header">
          <h3>Global Threat Activity</h3>

          <span>
            Live monitoring
          </span>
        </div>


        <div className="world-map">

          <div className="map-grid"></div>

          <div
            className="map-marker marker-us"
            onClick={() => setSelectedThreat(threats[0])}
          >
            <span></span>
          </div>

          <div
            className="map-marker marker-ru"
            onClick={() => setSelectedThreat(threats[1])}
          >
            <span></span>
          </div>

          <div
            className="map-marker marker-cn"
            onClick={() => setSelectedThreat(threats[2])}
          >
            <span></span>
          </div>

          <div
            className="map-marker marker-in"
            onClick={() => setSelectedThreat(threats[3])}
          >
            <span></span>
          </div>

          <div
            className="map-marker marker-de"
            onClick={() => setSelectedThreat(threats[4])}
          >
            <span></span>
          </div>


          <div className="map-title">
            GLOBAL THREAT ACTIVITY
          </div>

        </div>

      </div>


      {/* Selected Threat */}

      {selectedThreat && (

        <div className="panel selected-threat">

          <div className="panel-header">

            <h3>
              {selectedThreat.country}
            </h3>

            <button
              className="close-threat"
              onClick={() => setSelectedThreat(null)}
            >
              ✕
            </button>

          </div>


          <div className="threat-details">

            <div>
              <span>Country</span>
              <strong>
                {selectedThreat.code}
              </strong>
            </div>

            <div>
              <span>Threats Detected</span>
              <strong>
                {selectedThreat.threats}
              </strong>
            </div>

            <div>
              <span>Severity</span>
              <strong
                className={
                  selectedThreat.severity === "Critical"
                    ? "risk-critical"
                    : selectedThreat.severity === "High"
                    ? "risk-high"
                    : "risk-medium"
                }
              >
                {selectedThreat.severity}
              </strong>
            </div>

          </div>

        </div>

      )}


      {/* Threat Sources */}

      <div className="panel threat-sources">

        <div className="panel-header">

          <h3>Top Threat Sources</h3>

          <span>
            Current activity
          </span>

        </div>


        <div className="threat-source-table">

          <div className="threat-source-row threat-source-header">
            <span>Country</span>
            <span>Threats</span>
            <span>Severity</span>
          </div>


          {threats.map((threat) => (

            <div
              className="threat-source-row"
              key={threat.code}
              onClick={() => setSelectedThreat(threat)}
            >

              <span>
                {threat.country}
              </span>

              <span>
                {threat.threats}
              </span>

              <span
                className={
                  threat.severity === "Critical"
                    ? "risk-critical"
                    : threat.severity === "High"
                    ? "risk-high"
                    : "risk-medium"
                }
              >
                {threat.severity}
              </span>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}

export default ThreatMap;