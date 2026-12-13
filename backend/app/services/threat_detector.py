
from datetime import datetime, timezone


def detect_threat(event):

    event_type = event.get("event_type")
    severity = event.get("severity")
    source_ip = event.get("source_ip")

    alert = None

    # Rule 1: Detect brute-force attacks
    if event_type == "brute_force":

        alert = {
            "source_ip": source_ip,
            "threat": "Brute Force Attack",
            "severity": "critical",
            "reason": "Repeated authentication failures detected"
        }

    # Rule 2: Detect port scanning
    elif event_type == "port_scan":

        alert = {
            "source_ip": source_ip,
            "threat": "Port Scanning",
            "severity": "high",
            "reason": "Suspicious port scanning activity detected"
        }

    # Rule 3: Detect suspicious network traffic
    elif event_type == "suspicious_traffic":

        alert = {
            "source_ip": source_ip,
            "threat": "Suspicious Network Traffic",
            "severity": severity,
            "reason": "Unusual network traffic detected"
        }

    # Rule 4: Detect failed login attempts
    elif event_type == "failed_login":

        alert = {
            "source_ip": source_ip,
            "threat": "Failed Login Activity",
            "severity": "medium",
            "reason": "Authentication failure detected"
        }

    if alert:
        alert["detected_at"] = datetime.now(timezone.utc).isoformat()

    return alert

