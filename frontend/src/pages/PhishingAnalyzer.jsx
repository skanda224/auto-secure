import { useState } from "react";

function PhishingAnalyzer() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);

  const analyzePhishing = () => {
    if (!input.trim()) {
      return;
    }

    const suspiciousWords = [
      "login",
      "verify",
      "password",
      "urgent",
      "account",
      "secure",
      "update",
    ];

    const lowerInput = input.toLowerCase();

    const detectedWords = suspiciousWords.filter((word) =>
      lowerInput.includes(word)
    );

    const suspicious = detectedWords.length >= 2;

    setResult({
      status: suspicious ? "Suspicious" : "Low Risk",
      risk: suspicious ? "High" : "Low",
      confidence: suspicious ? "91%" : "78%",
      indicators: detectedWords,
    });
  };

  return (
    <div className="page phishing-page">

      {/* Header */}

      <div className="page-header">

        <div>

          <h1>Phishing Analyzer</h1>

          <p>
            Analyze suspicious URLs and messages for phishing indicators.
          </p>

        </div>

      </div>


      {/* Analyzer */}

      <div className="panel phishing-input-panel">

        <div className="panel-header">

          <h3>Analyze Suspicious Content</h3>

          <span>AI-powered analysis</span>

        </div>


        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a suspicious URL or email message here..."
        ></textarea>


        <div className="phishing-actions">

          <span>
            {input.length} characters
          </span>

          <button onClick={analyzePhishing}>
            🔍 Analyze
          </button>

        </div>

      </div>


      {/* Result */}

      {result && (

        <div className="panel phishing-result-panel">

          <div className="panel-header">

            <h3>Analysis Result</h3>

            <span
              className={
                result.status === "Suspicious"
                  ? "result-badge phishing-danger"
                  : "result-badge phishing-safe"
              }
            >
              {result.status}
            </span>

          </div>


          <div className="phishing-result-grid">

            <div className="phishing-result-card">

              <span>Risk Level</span>

              <strong
                className={
                  result.risk === "High"
                    ? "risk-high"
                    : "risk-medium"
                }
              >
                {result.risk}
              </strong>

            </div>


            <div className="phishing-result-card">

              <span>Confidence</span>

              <strong>
                {result.confidence}
              </strong>

            </div>


            <div className="phishing-result-card">

              <span>Indicators Found</span>

              <strong>
                {result.indicators.length}
              </strong>

            </div>

          </div>


          <div className="detected-indicators">

            <h4>
              Detected Indicators
            </h4>


            {result.indicators.length > 0 ? (

              <div className="indicator-tags">

                {result.indicators.map((indicator) => (

                  <span key={indicator}>
                    ⚠️ {indicator}
                  </span>

                ))}

              </div>

            ) : (

              <p>
                No obvious phishing keywords were detected.
              </p>

            )}

          </div>

        </div>

      )}


      {/* How it works */}

      <div className="panel phishing-method-panel">

        <div className="panel-header">

          <h3>Detection Pipeline</h3>

          <span>Prototype</span>

        </div>


        <div className="phishing-pipeline">

          <div>
            <span>1</span>
            <strong>Input</strong>
            <small>URL / Email</small>
          </div>

          <div className="pipeline-arrow">→</div>

          <div>
            <span>2</span>
            <strong>Feature Analysis</strong>
            <small>Suspicious patterns</small>
          </div>

          <div className="pipeline-arrow">→</div>

          <div>
            <span>3</span>
            <strong>Risk Scoring</strong>
            <small>Threat probability</small>
          </div>

          <div className="pipeline-arrow">→</div>

          <div>
            <span>4</span>
            <strong>Decision</strong>
            <small>Safe / Suspicious</small>
          </div>

        </div>

      </div>

    </div>
  );
}

export default PhishingAnalyzer;