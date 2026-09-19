import { useState } from "react";

function IOCExplorer() {
  const [ioc, setIoc] = useState("");
  const [type, setType] = useState("IP Address");
  const [result, setResult] = useState(null);

  const analyzeIOC = () => {
    if (!ioc.trim()) {
      return;
    }

    setResult({
      value: ioc,
      type: type,
      status: "Suspicious",
      risk: "High",
      confidence: "87%",
    });
  };

  return (
    <div className="page ioc-page">

      <div className="page-header">
        <div>
          <h1>IOC Explorer</h1>
          <p>Analyze indicators of compromise and identify potential threats.</p>
        </div>
      </div>


      {/* Search Section */}

      <div className="panel ioc-search-panel">

        <h3>Analyze Indicator</h3>

        <p className="panel-description">
          Enter an IP address, domain, URL, or file hash to analyze it.
        </p>

        <div className="ioc-search">

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option>IP Address</option>
            <option>Domain</option>
            <option>URL</option>
            <option>File Hash</option>
          </select>

          <input
            type="text"
            value={ioc}
            onChange={(e) => setIoc(e.target.value)}
            placeholder="Enter indicator..."
          />

          <button onClick={analyzeIOC}>
            Analyze IOC
          </button>

        </div>

      </div>


      {/* Result */}

      {result && (
        <div className="panel ioc-result">

          <div className="panel-header">
            <h3>Analysis Result</h3>

            <span className="result-badge">
              {result.status}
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
              <strong className="risk-high">
                {result.risk}
              </strong>
            </div>

            <div className="ioc-detail">
              <span>Confidence</span>
              <strong>{result.confidence}</strong>
            </div>

          </div>


          <div className="analysis-message">

            <span>⚠️</span>

            <div>
              <strong>Potential threat detected</strong>

              <p>
                This indicator has been classified as suspicious
                based on the current threat intelligence analysis.
              </p>
            </div>

          </div>

        </div>
      )}


      {/* Recent IOCs */}

      <div className="panel recent-iocs">

        <div className="panel-header">
          <h3>Recent Indicators</h3>
          <span>Latest analyzed IOCs</span>
        </div>


        <div className="ioc-table">

          <div className="ioc-row ioc-table-header">
            <span>Indicator</span>
            <span>Type</span>
            <span>Risk</span>
            <span>Status</span>
          </div>


          <div className="ioc-row">
            <span>192.168.10.24</span>
            <span>IP Address</span>
            <span className="risk-high">High</span>
            <span>Suspicious</span>
          </div>


          <div className="ioc-row">
            <span>malicious-example.com</span>
            <span>Domain</span>
            <span className="risk-critical">Critical</span>
            <span>Malicious</span>
          </div>


          <div className="ioc-row">
            <span>https://example-site.com/login</span>
            <span>URL</span>
            <span className="risk-medium">Medium</span>
            <span>Suspicious</span>
          </div>


          <div className="ioc-row">
            <span>
              5f4dcc3b5aa765d61d8327deb882cf99
            </span>

            <span>File Hash</span>

            <span className="risk-high">
              High
            </span>

            <span>Detected</span>
          </div>

        </div>

      </div>

    </div>
  );
}

export default IOCExplorer;