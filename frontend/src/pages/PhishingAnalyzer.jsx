
import { useState } from "react";

function PhishingAnalyzer() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState(null);

  const analyzePhishing = () => {
    if (!input.trim()) {
      setResult(null);
      return;
    }

    const text = input.toLowerCase();
    const indicators = [];
    let score = 0;

    const keywordGroups = [
      {
        words: ["password", "login", "verify account", "credentials"],
        label: "Credential-related language",
        points: 20,
      },
      {
        words: ["urgent", "immediately", "act now", "limited time"],
        label: "Urgent or pressure-based language",
        points: 15,
      },
      {
        words: ["account suspended", "account blocked", "account locked"],
        label: "Account suspension warning",
        points: 20,
      },
      {
        words: ["click here", "update your account", "confirm identity"],
        label: "Suspicious call to action",
        points: 15,
      },
    ];

    keywordGroups.forEach((group) => {
      if (group.words.some((word) => text.includes(word))) {
        indicators.push(group.label);
        score += group.points;
      }
    });

    const urlRegex = /https?:\/\/[^\s<>"']+/gi;
    const urls = input.match(urlRegex) || [];

    const shorteners = [
      "bit.ly",
      "tinyurl.com",
      "t.co",
      "is.gd",
      "cutt.ly",
      "rb.gy",
    ];

    urls.forEach((rawUrl) => {
      try {
        const url = new URL(rawUrl);
        const hostname = url.hostname.toLowerCase();

        if (url.protocol === "http:") {
          indicators.push("Unencrypted HTTP URL");
          score += 15;
        }

        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
          indicators.push("URL uses an IP address instead of a domain");
          score += 25;
        }

        if (hostname.startsWith("xn--") || hostname.includes(".xn--")) {
          indicators.push("Internationalized domain name detected");
          score += 20;
        }

        if (shorteners.includes(hostname)) {
          indicators.push("URL shortening service detected");
          score += 15;
        }

        if (url.username || url.password) {
          indicators.push("URL contains embedded credentials");
          score += 25;
        }

        if (hostname.split(".").length > 4) {
          indicators.push("Unusually long subdomain structure");
          score += 10;
        }
      } catch {
        indicators.push("Malformed URL detected");
        score += 10;
      }
    });

    score = Math.min(score, 100);

    const risk =
      score >= 50 ? "High" :
      score >= 25 ? "Medium" :
      "Low";

    setResult({
      score,
      risk,
      indicators: [...new Set(indicators)],
      urlsFound: urls.length,
    });
  };

  const resetAnalyzer = () => {
    setInput("");
    setResult(null);
  };

  return (
    <div className="page phishing-page">
      <div className="page-header">
        <div>
          <h1>Phishing Analyzer</h1>
          <p>
            Analyze suspicious URLs and messages for phishing indicators.
          </p>
        </div>
      </div>

      <div className="panel phishing-input-panel">
        <div className="panel-header">
          <h3>Analyze Suspicious Content</h3>
          <span>Rule-based analysis</span>
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste a suspicious URL or email message here..."
        />

        <div className="phishing-actions">
          <span>{input.length} characters</span>

          <button onClick={analyzePhishing}>
            🔍 Analyze
          </button>

          <button onClick={resetAnalyzer}>
            Reset
          </button>
        </div>
      </div>

      {result && (
        <div className="panel phishing-result-panel">
          <div className="panel-header">
            <h3>Analysis Result</h3>

            <span
              className={
                result.risk === "High"
                  ? "result-badge phishing-danger"
                  : "result-badge phishing-safe"
              }
            >
              {result.risk} Risk
            </span>
          </div>

          <div className="phishing-result-grid">
            <div className="phishing-result-card">
              <span>Risk Score</span>
              <strong>{result.score}/100</strong>
            </div>

            <div className="phishing-result-card">
              <span>Indicators Found</span>
              <strong>{result.indicators.length}</strong>
            </div>

            <div className="phishing-result-card">
              <span>URLs Found</span>
              <strong>{result.urlsFound}</strong>
            </div>
          </div>

          <div className="detected-indicators">
            <h4>Detected Indicators</h4>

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
                No configured phishing indicators were detected.
                This does not guarantee that the content is safe.
              </p>
            )}
          </div>

          <p>
            Risk score is based on configured rules, not a trained
            machine-learning probability.
          </p>
        </div>
      )}

      <div className="panel phishing-method-panel">
        <div className="panel-header">
          <h3>Detection Pipeline</h3>
          <span>Rule-based prototype</span>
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
            <small>URL and text patterns</small>
          </div>

          <div className="pipeline-arrow">→</div>

          <div>
            <span>3</span>
            <strong>Risk Scoring</strong>
            <small>Rule-based score</small>
          </div>

          <div className="pipeline-arrow">→</div>

          <div>
            <span>4</span>
            <strong>Decision</strong>
            <small>Low / Medium / High</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PhishingAnalyzer;
