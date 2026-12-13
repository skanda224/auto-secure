
from database import init_db, save_event, fetch_events
from datetime import datetime, timezone

# Step 1: Initialize database
init_db()
print("Database initialized successfully!")

# Step 2: Create a sample security event
event = {
    "timestamp": datetime.now(timezone.utc).isoformat(),
    "source_ip": "192.168.1.100",
    "event_type": "brute_force",
    "severity": "critical",
    "description": "Repeated authentication failures"
}

# Step 3: Save event
save_event(event)
print("Security event saved successfully!")

# Step 4: Retrieve stored events
events = fetch_events()

print("\nStored Security Events:")
for item in events:
    print(dict(item))
