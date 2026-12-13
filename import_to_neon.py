import os
import json
import psycopg
from psycopg import sql
from dotenv import load_dotenv

load_dotenv(dotenv_path=".env", override=True)

DATABASE_URL = os.getenv("DATABASE_URL")

TABLE_COLUMNS = {
    "security_events": [
        "id", "timestamp", "source_ip", "event_type", "severity", "description"
    ],
    "threat_alerts": [
        "id", "detected_at", "source_ip", "threat", "severity",
        "reason", "detection_method", "model_agreement", "ml_predictions"
    ],
    "automation_workflows": [
        "id", "name", "description", "trigger_condition", "action",
        "enabled", "execution_count", "last_executed_at"
    ],
    "ioc_records": [
        "id", "indicator_value", "indicator_type", "status",
        "risk_level", "confidence", "created_at"
    ],
    "otx_lookup_history": [
        "id", "indicator_value", "indicator_type", "source",
        "threat_status", "pulse_count", "reputation", "country",
        "asn", "validation_info", "response_json", "checked_at"
    ],
    "investigations": [
        "id", "created_at", "source_ip", "threat", "severity",
        "reason", "detection_method", "status"
    ]
}

if not DATABASE_URL:
    raise SystemExit("ERROR: DATABASE_URL missing from .env")

with open("local_backup.json", "r", encoding="utf-8") as file:
    backup = json.load(file)

if set(backup) != set(TABLE_COLUMNS):
    raise SystemExit("ERROR: Backup table names do not match.")

for table, columns in TABLE_COLUMNS.items():
    records = backup[table]

    if not isinstance(records, list):
        raise SystemExit(f"ERROR: Invalid records for {table}")

    for record in records:
        if set(record.keys()) != set(columns):
            raise SystemExit(f"ERROR: Column mismatch in {table}")

total = sum(len(rows) for rows in backup.values())
print(f"Prepared {total} records for import.")

with psycopg.connect(DATABASE_URL) as conn:
    with conn.cursor() as cur:

        # Safety check: never overwrite existing cloud records.
        for table in TABLE_COLUMNS:
            cur.execute(
                sql.SQL("SELECT COUNT(*) FROM {}").format(
                    sql.Identifier(table)
                )
            )

            if cur.fetchone()[0] != 0:
                raise RuntimeError(
                    f"{table} is not empty. Import cancelled."
                )

        # Import records, preserving original IDs.
        for table, columns in TABLE_COLUMNS.items():
            records = backup[table]

            if not records:
                continue

            query = sql.SQL("INSERT INTO {} ({}) VALUES ({})").format(
                sql.Identifier(table),
                sql.SQL(", ").join(map(sql.Identifier, columns)),
                sql.SQL(", ").join(
                    sql.Placeholder() for _ in columns
                )
            )

            values = [
                tuple(record[column] for column in columns)
                for record in records
            ]

            cur.executemany(query, values)
            print(f"Imported {len(records)} records into {table}")

        # Synchronize identity generators with imported IDs.
        for table in TABLE_COLUMNS:
            cur.execute(
                sql.SQL(
                    "SELECT setval("
                    "pg_get_serial_sequence(%s, 'id'), "
                    "MAX(id), true"
                    ") FROM {}"
                ).format(sql.Identifier(table)),
                (f"public.{table}",)
            )

print("\nIMPORT COMPLETED SUCCESSFULLY!")
print("Total records imported:", total)
