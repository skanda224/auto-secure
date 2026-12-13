
import requests
from collector.event_collector import collect_events

API_URL = "http://127.0.0.1:5000/api/events"


def send_events():

    events = collect_events()

    print("\nSending events to Auto-Secure...\n")

    for event in events:

        try:
            response = requests.post(
                API_URL,
                json=event,
                timeout=5
            )

            if response.status_code == 201:
                print("SUCCESS:", response.json()["message"])
            else:
                print("FAILED:", response.status_code)
                print(response.text)

        except requests.exceptions.RequestException as error:
            print("Connection error:", error)


if __name__ == "__main__":
    send_events()
