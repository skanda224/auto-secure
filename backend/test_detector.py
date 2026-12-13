
from app.services.threat_detector import detect_threat

# Test cases
test_events = [
    {
        "source_ip": "192.0.2.40",
        "event_type": "brute_force",
        "severity": "critical",
        "expected_threat": "Brute Force Attack",
        "expected_severity": "critical"
    },
    {
        "source_ip": "198.51.100.25",
        "event_type": "port_scan",
        "severity": "high",
        "expected_threat": "Port Scanning",
        "expected_severity": "high"
    },
    {
        "source_ip": "203.0.113.50",
        "event_type": "suspicious_traffic",
        "severity": "critical",
        "expected_threat": "Suspicious Network Traffic",
        "expected_severity": "critical"
    },
    {
        "source_ip": "192.0.2.10",
        "event_type": "failed_login",
        "severity": "medium",
        "expected_threat": "Failed Login Activity",
        "expected_severity": "medium"
    },
    {
        "source_ip": "192.0.2.99",
        "event_type": "unknown_event",
        "severity": "low",
        "expected_threat": None,
        "expected_severity": None
    }
]

print("\nAUTO-SECURE THREAT DETECTION TESTS")
print("===================================")

for event in test_events:

    result = detect_threat(event)

    if event["expected_threat"] is None:
        assert result is None
        print(f"PASS: {event['event_type']} - No alert generated")

    else:
        assert result is not None
        assert result["threat"] == event["expected_threat"]
        assert result["severity"] == event["expected_severity"]
        assert "detected_at" in result

        print(
            f"PASS: {event['event_type']} - "
            f"{result['threat']} - {result['severity']}"
        )

print("\nAll detection tests passed!")
