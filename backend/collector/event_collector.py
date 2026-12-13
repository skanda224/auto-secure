
from datetime import datetime, timezone
import json


# Function to create a security event
def create_event(source_ip, event_type, severity, description):

    # Validate severity level
    valid_severities = ["low", "medium", "high", "critical"]

    if severity not in valid_severities:
        raise ValueError("Invalid severity level")

    event = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "source_ip": source_ip,
        "event_type": event_type,
        "severity": severity,
        "description": description
    }

    return event


# Function to collect security events
def collect_events():

    events = []

    # Event 1: Failed Login
    event1 = create_event(
        "192.0.2.10",
        "failed_login",
        "medium",
        "Multiple failed login attempts"
    )

    # Event 2: Port Scanning
    event2 = create_event(
        "198.51.100.25",
        "port_scan",
        "high",
        "Suspicious port scanning activity detected"
    )

    # Event 3: Suspicious Traffic
    event3 = create_event(
        "203.0.113.50",
        "suspicious_traffic",
        "critical",
        "Unusual network traffic detected"
    )

    # Event 4: Brute Force Attack
    event4 = create_event(
        "192.0.2.40",
        "brute_force",
        "critical",
        "Repeated authentication failures"
    )

    # Add events to the list
    events.append(event1)
    events.append(event2)
    events.append(event3)
    events.append(event4)

    return events


# Main execution
if __name__ == "__main__":

    collected_events = collect_events()

    print("\n========== AUTO-SECURE ==========")
    print("       SECURITY EVENT COLLECTOR")
    print("=================================\n")

    print(f"Total Events Collected: {len(collected_events)}\n")

    print(json.dumps(collected_events, indent=4))
