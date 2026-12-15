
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
        keywords: [
          "password",
          "login",
          "verify your account",
          "credentials",
          "bank details",
          "credit card",
          "otp",
          "one time password",
        ],
        points: 20,
        message: "Requests sensitive information or login credentials",
      },
      {
        keywords: [
          "urgent",
          "immediately",
          "act now",
          "within 24 hours",
          "limited time",
          "final warning",
        ],
        points: 15,
        message: "Uses urgency or pressure tactics",
      },
      {
        keywords: [
          "account suspended",
          "account blocked",
          "account locked",
          "unusual activity",
          "security alert",
        ],
        points: 20,
        message: "Contains suspicious account security warnings",
      },
      {
        keywords: [
          "click here",
          "open attachment",
          "claim now",
          "update now",
          "confirm now",
          "download now",
        ],
        points: 15,
        message: "Contains suspicious calls to action",
      },
    ];

    keywordGroups.forEach((group) => {
      if (group.keywords.some((keyword) => text.includes(keyword))) {
        score += group.points;
        indicators.push(group.message);
      }
    });

    const urlRegex = /https?:\/\/[^\s]+/gi;
    const urls = input.match(urlRegex) || [];

    urls.forEach((rawUrl) => {
      try {
        const url = new URL(rawUrl);
        const hostname = url.hostname.toLowerCase();

        if (url.protocol === "http:") {
          score += 15;
          indicators.push("Website uses insecure HTTP");
        }

        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
          score += 25;
          indicators.push("URL uses an IP address instead of a domain");
        }

        if (hostname.includes("xn--")) {
          score += 20;
          indicators.push("URL contains potentially deceptive punycode");
        }

        const shorteners = [
          "bit.ly",
          "tinyurl.com",
          "t.co",
          "goo.gl",
          "is.gd",
          "cutt.ly",
          "ow.ly",
        ];

        if (shorteners.some((domain) => hostname === domain || hostname.endsWith("." + domain))) {
          score += 15;
          indicators.push("URL uses a shortened link");
        }

        if (url.username || url.password) {
          score += 25;
          indicators.push("URL contains embedded login credentials");
        }

        if (hostname.split(".").length > 4) {
          score += 10;
          indicators.push("URL contains an unusually long subdomain");
        }
      } catch {
        score += 10;
        indicators.push("URL appears malformed or invalid");
      }
    });

    score = Math.min(score, 100);

    let risk = "Low";

    if (score >= 50) {
      risk = "High";
    } else if (score >= 25) {
      risk = "Medium";
    }

    if (indicators.length === 0) {
      indicators.push("No obvious phishing indicators detected");
    }

    setResult({
      score,
      risk,
      indicators,
    });
  };

  const resetAnalyzer = () => {
    setInput("");
    setResult(null);
  };

  const getRiskClass = () => {
    if (!result) return "";

    if (result.risk === "High") return "result-badge phishing-danger";
    if (result.risk === "Medium") return "result-badge phishing-warning";

    return "result-badge phishing-safe";
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Phishing Analyzer</h1>
          <p>
            Analyze suspicious messages and URLs using rule-based threat
            detection.
          </p>
        </div>
      </div>

      <div className="content-card">
        <h2>Analyze Suspicious Content</h2>

        <p>
          Paste an email, message, or suspicious URL below to identify
          potential phishing indicators.
        </p>

        <textarea
          className="analyzer-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste suspicious email, message, or URL here..."
          rows={8}
        />

        <div className="analyzer-actions">
          <button
            className="primary-button"
            onClick={analyzePhishing}
            disabled={!input.trim()}
          >
            🔍 Analyze
          </button>

          <button
            className="secondary-button"
            onClick={resetAnalyzer}
          >
            Reset
          </button>
        </div>
      </div>

      {result && (
        <div className="content-card">
          <h2>Analysis Results</h2>

          <div className="result-summary">
            <div>
              <p>Risk Score</p>
              <h2>{result.score}/100</h2>
            </div>

            <div>
              <p>Risk Level</p>
              <span className={getRiskClass()}>
                {result.risk} Risk
              </span>
            </div>
          </div>

          <div className="risk-progress">
            <div
              className={`risk-progress-fill ${
                result.risk === "High"
                  ? "phishing-danger"
                  : result.risk === "Medium"
                  ? "phishing-warning"
                  : "phishing-safe"
              }`}
              style={{ width: `${result.score}%` }}
            />
          </div>

          <h3>Detected Indicators</h3>

          <ul className="indicator-list">
            {result.indicators.map((indicator, index) => (
              <li key={index}>
                {result.score > 0 ? "⚠️" : "✓"} {indicator}
              </li>
            ))}
          </ul>

          <div className="analysis-conclusion">
            {result.risk === "High" && (
              <p>
                <strong>Warning:</strong> This content contains multiple
                suspicious indicators. Avoid clicking links or sharing
                sensitive information.
              </p>
            )}

            {result.risk === "Medium" && (
              <p>
                <strong>Caution:</strong> Some suspicious indicators were
                detected. Verify the sender and website before interacting.
              </p>
            )}

            {result.risk === "Low" && (
              <p>
                <strong>Low Risk:</strong> No obvious phishing indicators
                were detected. This does not guarantee that the content is
                safe.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="content-card">
        <h3>How the Analyzer Works</h3>

        <div className="analysis-steps">
          <p>1. Enter suspicious email content, messages, or URLs.</p>
          <p>2. The analyzer checks for suspicious keywords and URL patterns.</p>
          <p>3. Risk points are assigned to detected indicators.</p>
          <p>4. A final risk score and classification are displayed.</p>
        </div>

        <p className="analyzer-note">
          Note: This is a rule-based analyzer, not a trained machine
          learning model. A low score does not guarantee that a message
          or URL is safe.
        </p>
      </div>
    </div>
  );
}

export default PhishingAnalyzer;
