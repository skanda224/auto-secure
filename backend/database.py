
import sqlite3
import json
from pathlib import Path
from datetime import datetime, timezone

DATABASE_NAME = Path(__file__).resolve().parent / "auto_secure.db"


# ==========================================
# DATABASE CONNECTION
# ==========================================

def get_connection():
    connection = sqlite3.connect(DATABASE_NAME, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


# ==========================================
# INITIALIZE DATABASE TABLES
# ==========================================

def init_db():
    connection = get_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS security_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                source_ip TEXT NOT NULL,
                event_type TEXT NOT NULL,
                severity TEXT NOT NULL,
                description TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS threat_alerts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                detected_at TEXT NOT NULL,
                source_ip TEXT,
                threat TEXT NOT NULL,
                severity TEXT NOT NULL,
                reason TEXT,
                detection_method TEXT,
                model_agreement TEXT,
                ml_predictions TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS automation_workflows (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE,
                description TEXT NOT NULL,
                trigger_condition TEXT NOT NULL,
                action TEXT NOT NULL,
                enabled INTEGER NOT NULL DEFAULT 0,
                execution_count INTEGER NOT NULL DEFAULT 0,
                last_executed_at TEXT
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS ioc_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                indicator_value TEXT NOT NULL,
                indicator_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Unverified',
                risk_level TEXT NOT NULL DEFAULT 'Unknown',
                confidence REAL,
                created_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS otx_lookup_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                indicator_value TEXT NOT NULL,
                indicator_type TEXT NOT NULL,
                source TEXT NOT NULL,
                threat_status TEXT,
                pulse_count INTEGER DEFAULT 0,
                reputation INTEGER,
                country TEXT,
                asn TEXT,
                validation_info TEXT,
                response_json TEXT NOT NULL,
                checked_at TEXT NOT NULL
            )
        """)

        # Critical Alert Response investigations
        connection.execute("""
            CREATE TABLE IF NOT EXISTS investigations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at TEXT NOT NULL,
                source_ip TEXT,
                threat TEXT NOT NULL,
                severity TEXT NOT NULL,
                reason TEXT,
                detection_method TEXT,
                status TEXT NOT NULL DEFAULT 'Open'
            )
        """)

        connection.commit()

    finally:
        connection.close()


# ==========================================
# SAVE SECURITY EVENTS
# ==========================================

def save_event(event):
    connection = get_connection()

    try:
        connection.execute("""
            INSERT INTO security_events
            (timestamp, source_ip, event_type, severity, description)
            VALUES (?, ?, ?, ?, ?)
        """, (
            event["timestamp"],
            event["source_ip"],
            event["event_type"],
            event["severity"],
            event["description"]
        ))

        connection.commit()

    finally:
        connection.close()


# ==========================================
# FETCH SECURITY EVENTS
# ==========================================

def fetch_events():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM security_events
            ORDER BY id DESC
        """).fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()


# ==========================================
# SAVE THREAT ALERTS
# ==========================================

def save_alert(alert):
    connection = get_connection()

    try:
        detected_at = alert.get("detected_at")

        if not detected_at:
            detected_at = datetime.now(timezone.utc).isoformat()

        ml_predictions = alert.get("ml_predictions")

        connection.execute("""
            INSERT INTO threat_alerts (
                detected_at, source_ip, threat, severity, reason,
                detection_method, model_agreement, ml_predictions
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            detected_at,
            alert.get("source_ip"),
            alert["threat"],
            alert["severity"],
            alert.get("reason"),
            alert.get("detection_method"),
            alert.get("model_agreement"),
            json.dumps(ml_predictions) if ml_predictions else None
        ))

        connection.commit()

    finally:
        connection.close()


# ==========================================
# FETCH THREAT ALERTS
# ==========================================

def fetch_alerts():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM threat_alerts
            ORDER BY id DESC
        """).fetchall()

        alerts = []

        for row in rows:
            alert = dict(row)

            if alert["ml_predictions"]:
                alert["ml_predictions"] = json.loads(
                    alert["ml_predictions"]
                )

            alerts.append(alert)

        return alerts

    finally:
        connection.close()


# ==========================================
# CREATE AUTOMATION WORKFLOWS
# ==========================================

def create_automation(workflow):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            INSERT OR IGNORE INTO automation_workflows (
                name, description, trigger_condition, action, enabled
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            workflow["name"],
            workflow["description"],
            workflow["trigger_condition"],
            workflow["action"],
            int(workflow.get("enabled", False))
        ))

        connection.commit()
        return cursor.rowcount > 0

    finally:
        connection.close()


# ==========================================
# FETCH AUTOMATION WORKFLOWS
# ==========================================

def fetch_automations():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM automation_workflows
            ORDER BY id ASC
        """).fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()


# ==========================================
# UPDATE AUTOMATION STATUS
# ==========================================

def update_automation(automation_id, enabled):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            UPDATE automation_workflows
            SET enabled = ?
            WHERE id = ?
        """, (int(enabled), automation_id))

        connection.commit()
        return cursor.rowcount > 0

    finally:
        connection.close()


# ==========================================
# RECORD AUTOMATION EXECUTION
# ==========================================

def record_automation_execution(automation_id):
    connection = get_connection()

    try:
        cursor = connection.execute("""
            UPDATE automation_workflows
            SET execution_count = execution_count + 1,
                last_executed_at = ?
            WHERE id = ? AND enabled = 1
        """, (
            datetime.now(timezone.utc).isoformat(),
            automation_id
        ))

        connection.commit()
        return cursor.rowcount > 0

    finally:
        connection.close()


# ==========================================
# SAVE INVESTIGATION
# ==========================================

def create_investigation(alert):
    connection = get_connection()

    try:
        created_at = datetime.now(timezone.utc).isoformat()

        cursor = connection.execute("""
            INSERT INTO investigations (
                created_at,
                source_ip,
                threat,
                severity,
                reason,
                detection_method,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?, 'Open')
        """, (
            created_at,
            alert.get("source_ip"),
            alert["threat"],
            alert["severity"],
            alert.get("reason"),
            alert.get("detection_method")
        ))

        connection.commit()

        return {
            "id": cursor.lastrowid,
            "created_at": created_at,
            "status": "Open"
        }

    finally:
        connection.close()


# ==========================================
# FETCH INVESTIGATIONS
# ==========================================

def fetch_investigations():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM investigations
            ORDER BY id DESC
        """).fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()


# ==========================================
# SAVE IOC RECORDS WITH DUPLICATE PREVENTION
# ==========================================

def save_ioc(indicator_value, indicator_type):
    connection = get_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        existing = connection.execute("""
            SELECT id
            FROM ioc_records
            WHERE indicator_type = ? COLLATE NOCASE
            AND indicator_value = ? COLLATE NOCASE
            ORDER BY id ASC
            LIMIT 1
        """, (
            indicator_type.strip(),
            indicator_value.strip()
        )).fetchone()

        if existing:
            connection.commit()
            return {"id": existing["id"], "created": False}

        created_at = datetime.now(timezone.utc).isoformat()

        cursor = connection.execute("""
            INSERT INTO ioc_records (
                indicator_value, indicator_type, status,
                risk_level, confidence, created_at
            )
            VALUES (?, ?, 'Unverified', 'Unknown', NULL, ?)
        """, (
            indicator_value.strip(),
            indicator_type.strip(),
            created_at
        ))

        connection.commit()

        return {"id": cursor.lastrowid, "created": True}

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


# ==========================================
# FETCH IOC RECORDS
# ==========================================

def fetch_iocs():
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM ioc_records
            ORDER BY id DESC
        """).fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()


# ==========================================
# SAVE ALIENVAULT OTX LOOKUP HISTORY
# ==========================================

def save_otx_lookup(result):
    connection = get_connection()

    try:
        checked_at = datetime.now(timezone.utc).isoformat()
        details = result.get("details", {})
        validation_info = details.get("validation")

        cursor = connection.execute("""
            INSERT INTO otx_lookup_history (
                indicator_value, indicator_type, source, threat_status,
                pulse_count, reputation, country, asn, validation_info,
                response_json, checked_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            result.get("indicator"),
            result.get("indicator_type"),
            result.get("source", "AlienVault OTX"),
            result.get("threat_status"),
            result.get("pulse_count", 0),
            result.get("reputation"),
            result.get("country"),
            result.get("asn"),
            json.dumps(validation_info) if validation_info is not None else None,
            json.dumps(result),
            checked_at
        ))

        connection.commit()

        return {
            "id": cursor.lastrowid,
            "checked_at": checked_at
        }

    finally:
        connection.close()


# ==========================================
# FETCH OTX LOOKUP HISTORY
# ==========================================

def fetch_otx_history(limit=100):
    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT * FROM otx_lookup_history
            ORDER BY id DESC
            LIMIT ?
        """, (limit,)).fetchall()

        history = []

        for row in rows:
            item = dict(row)
            item["response_json"] = json.loads(item["response_json"])

            if item["validation_info"]:
                item["validation_info"] = json.loads(
                    item["validation_info"]
                )

            history.append(item)

        return history

    finally:
        connection.close()
