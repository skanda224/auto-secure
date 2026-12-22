
from flask_cors import CORS
from flask import Flask, jsonify, request

import ipaddress
import re
from urllib.parse import urlparse

from database import (
    init_db,
    save_event,
    fetch_events,
    save_alert,
    fetch_alerts,
    fetch_automations,
    update_automation,
    record_automation_execution,
    create_investigation,
    fetch_investigations,
    update_investigation_status,
    save_ioc,
    fetch_iocs,
    update_ioc_assessment,
    save_otx_lookup,
    fetch_otx_history
)

from app.services.threat_detector import detect_threat
from app.services.ml_detector import predict_all
from app.services.hybrid_detector import detect_hybrid
from app.services.otx_service import lookup_otx


app = Flask(__name__)

# Initialize database
init_db()

# Frontend CORS configuration
CORS(app, resources={
    r"/api/*": {
        "origins": [
            "https://auto-secure-seven.vercel.app",
            "http://localhost:5173",
            "http://localhost:5174"
        ]
    }
})


# ==========================================
# AUTOMATION HELPERS
# ==========================================

def get_enabled_automation(name):
    workflows = fetch_automations()

    for workflow in workflows:
        if (
            workflow["name"] == name
            and workflow["enabled"] == 1
        ):
            return workflow

    return None


def execute_automation(workflow_name):
    workflow = get_enabled_automation(workflow_name)

    if not workflow:
        return False

    return record_automation_execution(workflow["id"])


# ==========================================
# 1. HOME ROUTE
# ==========================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Auto-Secure backend is running!",
        "health": {
            "status": "healthy"
        },
        "threats": [
            {
                "ip": "192.0.2.10",
                "severity": "high",
                "type": "Suspicious traffic"
            },
            {
                "ip": "198.51.100.25",
                "severity": "medium",
                "type": "Port scanning"
            }
        ]
    })


# ==========================================
# 2. HEALTH CHECK
# ==========================================

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy"
    })


# ==========================================
# 3. CREATE SECURITY EVENTS
# ==========================================

@app.route("/api/events", methods=["POST"])
def create_event():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    required_fields = [
        "timestamp",
        "source_ip",
        "event_type",
        "severity",
        "description"
    ]

    for field in required_fields:
        if not isinstance(data.get(field), str) or not data[field].strip():
            return jsonify({
                "error": f"Missing or invalid field: {field}"
            }), 400

    if data["severity"] not in ["low", "medium", "high", "critical"]:
        return jsonify({"error": "Invalid severity"}), 400

    save_event(data)

    alert = detect_threat(data)
    automation_results = []
    investigation = None

    if alert:
        alert["detection_method"] = "Rule-based"
        save_alert(alert)

        if alert.get("severity") in ["high", "critical"]:
            workflow = get_enabled_automation("Threat Notification")

            if workflow:
                executed = record_automation_execution(workflow["id"])

                automation_results.append({
                    "workflow": "Threat Notification",
                    "status": "Success" if executed else "Not recorded"
                })

        if alert.get("severity") == "critical":
            workflow = get_enabled_automation("Critical Alert Response")

            if workflow:
                try:
                    investigation = create_investigation(alert)

                    executed = record_automation_execution(
                        workflow["id"]
                    )

                    automation_results.append({
                        "workflow": "Critical Alert Response",
                        "status": "Success" if executed else "Not recorded",
                        "investigation": investigation
                    })

                except Exception:
                    app.logger.exception(
                        "Critical Alert investigation creation failed"
                    )

                    automation_results.append({
                        "workflow": "Critical Alert Response",
                        "status": "Failed"
                    })

    return jsonify({
        "message": "Security event saved successfully",
        "event": data,
        "alert": alert,
        "investigation": investigation,
        "automations": automation_results
    }), 201


# ==========================================
# 4. SECURITY EVENT SIMULATOR
# ==========================================

@app.route("/api/simulator/events", methods=["POST"])
def simulate_security_event():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid JSON request"
        }), 400

    event = data.get("event")
    flow = data.get("features")

    if not isinstance(event, dict):
        return jsonify({
            "error": "Request must contain an event object"
        }), 400

    required_fields = [
        "timestamp",
        "source_ip",
        "event_type",
        "severity",
        "description"
    ]

    for field in required_fields:
        if (
            not isinstance(event.get(field), str)
            or not event[field].strip()
        ):
            return jsonify({
                "error": f"Missing or invalid event field: {field}"
            }), 400

    if event["severity"] not in [
        "low", "medium", "high", "critical"
    ]:
        return jsonify({
            "error": "Invalid severity"
        }), 400

    try:
        ipaddress.ip_address(event["source_ip"])
    except ValueError:
        return jsonify({
            "error": "Invalid source IP address"
        }), 400

    if flow is not None and not isinstance(flow, dict):
        return jsonify({
            "error": "Features must be a dictionary"
        }), 400

    try:
        alert = detect_hybrid(event, flow)

        save_event(event)

        automation_results = []
        investigation = None

        if alert and alert.get("threat") != "Benign Network Activity":

            save_alert(alert)

            if alert.get("severity") in ["high", "critical"]:

                workflow = get_enabled_automation(
                    "Threat Notification"
                )

                if workflow:
                    executed = record_automation_execution(
                        workflow["id"]
                    )

                    automation_results.append({
                        "workflow": "Threat Notification",
                        "status": "Success" if executed else "Not recorded"
                    })

            if alert.get("severity") == "critical":

                workflow = get_enabled_automation(
                    "Critical Alert Response"
                )

                if workflow:
                    try:
                        investigation = create_investigation(alert)

                        executed = record_automation_execution(
                            workflow["id"]
                        )

                        automation_results.append({
                            "workflow": "Critical Alert Response",
                            "status": "Success" if executed else "Not recorded",
                            "investigation": investigation
                        })

                    except Exception:
                        app.logger.exception(
                            "Simulator investigation creation failed"
                        )

                        automation_results.append({
                            "workflow": "Critical Alert Response",
                            "status": "Failed"
                        })

        return jsonify({
            "message": "Simulator event processed successfully",
            "event": event,
            "alert": alert,
            "investigation": investigation,
            "automations": automation_results
        }), 201

    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    except Exception:
        app.logger.exception(
            "Security Event Simulator processing failed"
        )

        return jsonify({
            "error": "Could not process simulator event"
        }), 500


# ==========================================
# 5. RETRIEVE SECURITY EVENTS
# ==========================================

@app.route("/api/events", methods=["GET"])
def get_events():
    events = fetch_events()

    return jsonify({
        "total_events": len(events),
        "events": events
    })


# ==========================================
# 6. RULE-BASED ALERTS
# ==========================================

@app.route("/api/alerts", methods=["GET"])
def get_rule_alerts():
    events = fetch_events()
    alerts = []

    for event in events:
        alert = detect_threat(event)

        if alert:
            alerts.append(alert)

    return jsonify({
        "total_alerts": len(alerts),
        "alerts": alerts
    })


# ==========================================
# 7. MACHINE LEARNING PREDICTION
# ==========================================

@app.route("/api/ml/predict", methods=["POST"])
def ml_predict():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    flow = data.get("features")

    if not isinstance(flow, dict):
        return jsonify({
            "error": "Request must contain a features dictionary"
        }), 400

    try:
        results = predict_all(flow)

        return jsonify({
            "message": "ML prediction completed successfully",
            "predictions": results
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


# ==========================================
# 8. HYBRID DETECTION
# ==========================================

@app.route("/api/hybrid/detect", methods=["POST"])
def hybrid_detect():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    event = data.get("event")
    flow = data.get("features")

    if not isinstance(event, dict):
        return jsonify({
            "error": "Request must contain an event object"
        }), 400

    if flow is not None and not isinstance(flow, dict):
        return jsonify({
            "error": "Features must be a dictionary"
        }), 400

    required_fields = [
        "source_ip",
        "event_type",
        "severity"
    ]

    for field in required_fields:
        if not isinstance(event.get(field), str) or not event[field].strip():
            return jsonify({
                "error": f"Missing or invalid field: {field}"
            }), 400

    if event["severity"] not in ["low", "medium", "high", "critical"]:
        return jsonify({"error": "Invalid severity"}), 400

    try:
        alert = detect_hybrid(event, flow)

        if alert and alert.get("threat") != "Benign Network Activity":
            save_alert(alert)

        return jsonify({
            "message": "Hybrid detection completed successfully",
            "alert": alert
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400


# ==========================================
# 9. RETRIEVE SAVED THREAT ALERTS
# ==========================================

@app.route("/api/saved-alerts", methods=["GET"])
def get_saved_alerts():
    alerts = fetch_alerts()

    return jsonify({
        "total_alerts": len(alerts),
        "alerts": alerts
    }), 200


# ==========================================
# 10. INVESTIGATION MANAGEMENT
# ==========================================

@app.route("/api/investigations", methods=["GET"])
def get_investigations():
    investigations = fetch_investigations()

    return jsonify({
        "total_investigations": len(investigations),
        "investigations": investigations
    }), 200


@app.route("/api/investigations", methods=["POST"])
def add_investigation():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    threat = data.get("threat")
    severity = data.get("severity")

    if not isinstance(threat, str) or not threat.strip():
        return jsonify({"error": "Threat is required"}), 400

    if (
        not isinstance(severity, str)
        or severity.lower() not in ["low", "medium", "high", "critical"]
    ):
        return jsonify({
            "error": "Severity must be low, medium, high, or critical"
        }), 400

    source_ip = data.get("source_ip")

    if source_ip is not None:
        if not isinstance(source_ip, str):
            return jsonify({"error": "Invalid source IP"}), 400

        try:
            ipaddress.ip_address(source_ip)
        except ValueError:
            return jsonify({"error": "Invalid source IP"}), 400

    alert = {
        "threat": threat.strip(),
        "severity": severity.lower(),
        "source_ip": source_ip,
        "reason": data.get(
            "reason",
            "Manually created investigation"
        ),
        "detection_method": data.get(
            "detection_method",
            "Manual"
        )
    }

    try:
        created = create_investigation(alert)

        investigations = fetch_investigations()

        record = next(
            (
                item for item in investigations
                if item["id"] == created["id"]
            ),
            created
        )

        return jsonify({
            "message": "Investigation created successfully",
            "investigation": record
        }), 201

    except Exception:
        app.logger.exception("Investigation creation failed")

        return jsonify({
            "error": "Could not create investigation"
        }), 500


@app.route(
    "/api/investigations/<int:investigation_id>",
    methods=["PATCH"]
)
def edit_investigation_status(investigation_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    status = data.get("status")

    allowed_statuses = [
        "Open",
        "In Progress",
        "Closed"
    ]

    if status not in allowed_statuses:
        return jsonify({
            "error": "Status must be Open, In Progress, or Closed"
        }), 400

    try:
        updated = update_investigation_status(
            investigation_id,
            status
        )

        if not updated:
            return jsonify({
                "error": "Investigation not found"
            }), 404

        investigations = fetch_investigations()

        record = next(
            (
                item for item in investigations
                if item["id"] == investigation_id
            ),
            None
        )

        return jsonify({
            "message": "Investigation status updated successfully",
            "investigation": record
        }), 200

    except Exception:
        app.logger.exception("Investigation status update failed")

        return jsonify({
            "error": "Could not update investigation status"
        }), 500


# ==========================================
# 11. RETRIEVE AUTOMATION WORKFLOWS
# ==========================================

@app.route("/api/automations", methods=["GET"])
def get_automations():
    automations = fetch_automations()

    return jsonify({
        "total_automations": len(automations),
        "automations": automations
    }), 200


# ==========================================
# 12. UPDATE AUTOMATION STATUS
# ==========================================

@app.route("/api/automations/<int:automation_id>", methods=["PUT"])
def toggle_automation(automation_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    enabled = data.get("enabled")

    if not isinstance(enabled, bool):
        return jsonify({
            "error": "The enabled field must be true or false"
        }), 400

    updated = update_automation(automation_id, enabled)

    if not updated:
        return jsonify({
            "error": "Automation not found"
        }), 404

    return jsonify({
        "message": "Automation updated successfully",
        "automation_id": automation_id,
        "enabled": enabled
    }), 200


# ==========================================
# 13. IOC VALIDATION AND ASSESSMENT
# ==========================================

def validate_ioc(value, indicator_type):

    if indicator_type == "IP Address":
        try:
            ipaddress.ip_address(value)
            return True
        except ValueError:
            return False

    elif indicator_type == "Domain":
        domain = value.rstrip(".")

        if len(domain) > 253:
            return False

        labels = domain.split(".")

        return (
            len(labels) >= 2
            and all(
                re.fullmatch(
                    r"[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?",
                    label
                )
                for label in labels
            )
        )

    elif indicator_type == "URL":
        try:
            parsed = urlparse(value)

            return (
                parsed.scheme in ("http", "https")
                and bool(parsed.hostname)
                and not any(char.isspace() for char in value)
            )
        except ValueError:
            return False

    elif indicator_type == "File Hash":
        return bool(
            re.fullmatch(
                r"(?:[a-fA-F0-9]{32}|[a-fA-F0-9]{40}|[a-fA-F0-9]{64})",
                value
            )
        )

    return False


def get_validation_text(validation):
    """Extract readable validation text from OTX responses."""

    messages = []

    def collect(item):
        if item is None:
            return

        if isinstance(item, str):
            messages.append(item)

        elif isinstance(item, dict):
            for key in ("message", "name", "description", "value"):
                value = item.get(key)

                if isinstance(value, (str, int, float)):
                    messages.append(str(value))

            for key, value in item.items():
                if key not in (
                    "message",
                    "name",
                    "description",
                    "value"
                ):
                    if isinstance(value, (dict, list, tuple)):
                        collect(value)

        elif isinstance(item, (list, tuple)):
            for value in item:
                collect(value)

    collect(validation)

    return " ".join(messages).strip()


def assess_otx_result(result):
    """
    Assess an IOC using OTX validation and pulse information.

    Explicit false-positive and whitelist validation takes priority
    over pulse counts.

    Pulse counts alone never establish a High or Critical threat.
    """

    validation_text = get_validation_text(
        (result.get("details") or {}).get("validation")
    ).lower()

    is_explicit_false_positive = (
        "known false positive" in validation_text
        or "contained in whitelisted prefix" in validation_text
        or bool(re.search(r"\bwhitelisted domain\b", validation_text))
        or "whitelisted hash" in validation_text
        or "whitelist hash" in validation_text
    )

    if is_explicit_false_positive:

        status = (
            "Known False Positive"
            if "false positive" in validation_text
            else "Whitelisted"
        )

        risk_level = "Low"

        reason = (
            "OTX returned explicit false-positive "
            "or whitelist validation."
        )

    elif (result.get("pulse_count") or 0) > 0:

        status = "Needs Review"
        risk_level = "Medium"

        reason = (
            "OTX has pulse references, but pulse counts alone "
            "do not prove malicious activity."
        )

    else:

        status = "Unverified"
        risk_level = "Unknown"

        reason = (
            "OTX returned no pulse references "
            "or conclusive validation."
        )

    return {
        "status": status,
        "risk_level": risk_level,
        "confidence": None,
        "reason": reason
    }


# ==========================================
# 14. CREATE IOC RECORD + AUTOMATION
# ==========================================

@app.route("/api/iocs", methods=["POST"])
def create_ioc():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    value = data.get("value")
    indicator_type = data.get("type")

    if not isinstance(value, str) or not value.strip():
        return jsonify({
            "error": "Indicator value is required"
        }), 400

    if indicator_type not in [
        "IP Address",
        "Domain",
        "URL",
        "File Hash"
    ]:
        return jsonify({
            "error": "Invalid indicator type"
        }), 400

    value = value.strip()

    if not validate_ioc(value, indicator_type):
        return jsonify({
            "error": "Invalid indicator format"
        }), 400

    saved = save_ioc(value, indicator_type)

    ioc_id = saved["id"]
    created = saved["created"]

    message = (
        "IOC stored successfully"
        if created else "IOC already exists"
    )

    status_code = 201 if created else 200

    automation_result = {
        "triggered": False,
        "status": "Skipped"
    }

    if created:
        workflow = get_enabled_automation("IOC Enrichment")

        if workflow:
            try:
                result = lookup_otx(value, indicator_type)

                history_record = save_otx_lookup(result)

                assessment = assess_otx_result(result)

                update_ioc_assessment(
                    value,
                    indicator_type,
                    assessment["status"],
                    assessment["risk_level"],
                    assessment["confidence"]
                )

                executed = record_automation_execution(
                    workflow["id"]
                )

                automation_result = {
                    "triggered": True,
                    "status": "Success" if executed else "Not recorded",
                    "action": "Threat Intelligence Lookup",
                    "threat_status": result.get("threat_status"),
                    "pulse_count": result.get("pulse_count", 0),
                    "risk_level": assessment["risk_level"],
                    "ioc_status": assessment["status"],
                    "history_id": history_record["id"]
                }

            except (ValueError, RuntimeError) as error:
                automation_result = {
                    "triggered": True,
                    "status": "Failed",
                    "error": str(error)
                }

            except Exception:
                app.logger.exception("IOC enrichment failed")

                automation_result = {
                    "triggered": True,
                    "status": "Failed",
                    "error": "Unexpected enrichment error"
                }

    stored_ioc = next(
        (
            item for item in fetch_iocs()
            if item["id"] == ioc_id
        ),
        None
    )

    return jsonify({
        "message": message,
        "duplicate": not created,
        "ioc": {
            "id": ioc_id,
            "value": value,
            "type": indicator_type,
            "status": (
                stored_ioc.get("status", "Unverified")
                if stored_ioc else "Unverified"
            ),
            "risk_level": (
                stored_ioc.get("risk_level", "Unknown")
                if stored_ioc else "Unknown"
            ),
            "confidence": (
                stored_ioc.get("confidence")
                if stored_ioc else None
            )
        },
        "automation": automation_result
    }), status_code


# ==========================================
# 15. RETRIEVE IOC RECORDS
# ==========================================

@app.route("/api/iocs", methods=["GET"])
def get_iocs():
    iocs = fetch_iocs()

    return jsonify({
        "total_iocs": len(iocs),
        "iocs": iocs
    }), 200


# ==========================================
# 16. ALIENVAULT OTX THREAT INTELLIGENCE
# ==========================================

@app.route("/api/otx/lookup", methods=["POST"])
def otx_lookup():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    value = data.get("value")
    indicator_type = data.get("type")

    if not isinstance(value, str) or not value.strip():
        return jsonify({
            "error": "Indicator value is required"
        }), 400

    if indicator_type not in [
        "IP Address",
        "Domain",
        "URL",
        "File Hash"
    ]:
        return jsonify({
            "error": "Invalid indicator type"
        }), 400

    value = value.strip()

    if not validate_ioc(value, indicator_type):
        return jsonify({
            "error": "Invalid indicator format"
        }), 400

    try:
        result = lookup_otx(value, indicator_type)

        history_record = save_otx_lookup(result)

        assessment = assess_otx_result(result)

        ioc_updated = update_ioc_assessment(
            value,
            indicator_type,
            assessment["status"],
            assessment["risk_level"],
            assessment["confidence"]
        )

        return jsonify({
            "message": "OTX lookup completed and saved successfully",
            "result": result,
            "ioc_assessment": {
                **assessment,
                "record_updated": ioc_updated
            },
            "history_id": history_record["id"],
            "checked_at": history_record["checked_at"]
        }), 200

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except RuntimeError as error:
        return jsonify({"error": str(error)}), 502


# ==========================================
# 17. RETRIEVE OTX INVESTIGATION HISTORY
# ==========================================

@app.route("/api/otx/history", methods=["GET"])
def get_otx_history():
    try:
        limit = request.args.get("limit", default=100, type=int)

        if limit < 1 or limit > 500:
            return jsonify({
                "error": "Limit must be between 1 and 500"
            }), 400

        history = fetch_otx_history(limit)

        return jsonify({
            "total_records": len(history),
            "history": history
        }), 200

    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid history limit"
        }), 400


# ==========================================
# 18. START BACKEND
# ==========================================

if __name__ == "__main__":
    print("================================")
    print("AUTO-SECURE BACKEND STARTED")
    print("================================")

    app.run(debug=True)
