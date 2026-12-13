
import os
from urllib.parse import quote

import requests
from dotenv import load_dotenv

# Load the API key from the project's root .env file.
PROJECT_ROOT = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "..")
)

load_dotenv(os.path.join(PROJECT_ROOT, ".env"))

OTX_API_KEY = os.getenv("OTX_API_KEY")

OTX_BASE_URL = "https://otx.alienvault.com/api/v1/indicators"


def get_otx_indicator_type(indicator_type, value):
    """Convert Auto-Secure IOC types into OTX API types."""

    indicator_type = indicator_type.strip().lower()

    if indicator_type in ("ip address", "ip"):
        return "IPv4"

    if indicator_type == "domain":
        return "domain"

    if indicator_type == "url":
        return "url"

    if indicator_type in ("file hash", "hash"):
        if len(value) == 32:
            return "file"
        if len(value) == 40:
            return "file"
        if len(value) == 64:
            return "file"

        raise ValueError("Unsupported file hash length")

    raise ValueError("Unsupported IOC type")


def lookup_otx(indicator_value, indicator_type):
    """
    Look up an IOC using AlienVault OTX.

    Returns general threat-intelligence information.
    """

    if not OTX_API_KEY:
        raise RuntimeError(
            "OTX_API_KEY is missing. Check your project .env file."
        )

    value = indicator_value.strip()

    otx_type = get_otx_indicator_type(indicator_type, value)

    # Build the API endpoint safely.
    encoded_value = quote(value, safe="")

    url = (
        f"{OTX_BASE_URL}/"
        f"{otx_type}/"
        f"{encoded_value}/general"
    )

    headers = {
        "X-OTX-API-KEY": OTX_API_KEY,
        "Accept": "application/json"
    }

    try:
        response = requests.get(
            url,
            headers=headers,
            timeout=20
        )

        if response.status_code == 401:
            raise RuntimeError("OTX API key is invalid.")

        if response.status_code == 403:
            raise RuntimeError("OTX access was denied.")

        if response.status_code == 404:
            return {
                "source": "AlienVault OTX",
                "indicator": value,
                "indicator_type": indicator_type,
                "threat_status": "No data found",
                "pulse_count": 0,
                "details": {}
            }

        response.raise_for_status()

        data = response.json()

        pulse_info = data.get("pulse_info", {})
        pulse_count = pulse_info.get("count", 0)

        return {
            "source": "AlienVault OTX",
            "indicator": value,
            "indicator_type": indicator_type,
            "threat_status": (
                "Reported" if pulse_count > 0
                else "No reports found"
            ),
            "pulse_count": pulse_count,
            "reputation": data.get("reputation"),
            "country": data.get("country_name"),
            "asn": data.get("asn"),
            "details": {
                "validation": data.get("validation"),
                "pulse_info": pulse_info
            }
        }

    except requests.exceptions.Timeout:
        raise RuntimeError("OTX request timed out.")

    except requests.exceptions.ConnectionError:
        raise RuntimeError("Could not connect to AlienVault OTX.")

    except requests.exceptions.HTTPError as error:
        raise RuntimeError(f"OTX API request failed: {error}")
