import sqlite3
import json
import os
from pathlib import Path
from typing import List, Dict, Any

DB_PATH = (
    Path("/tmp/cityshield.db")
    if os.environ.get("VERCEL") == "1"
    else Path(__file__).parent.parent / "cityshield.db"
)


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    cur = conn.cursor()

    cur.execute("""
        CREATE TABLE IF NOT EXISTS assets (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            sector TEXT NOT NULL,
            criticality INTEGER NOT NULL,
            ip_address TEXT NOT NULL,
            status TEXT NOT NULL,
            risk_score INTEGER NOT NULL,
            x REAL NOT NULL,
            y REAL NOT NULL,
            dependencies TEXT NOT NULL,
            description TEXT NOT NULL
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS events (
            id TEXT PRIMARY KEY,
            timestamp TEXT NOT NULL,
            asset_id TEXT NOT NULL,
            event_type TEXT NOT NULL,
            classification TEXT NOT NULL,
            severity INTEGER NOT NULL,
            risk_score INTEGER NOT NULL,
            anomaly_score REAL NOT NULL,
            packet_rate INTEGER NOT NULL,
            bytes_transferred INTEGER NOT NULL,
            failed_logins INTEGER NOT NULL,
            unusual_port INTEGER NOT NULL,
            explanation TEXT NOT NULL,
            risk_breakdown TEXT NOT NULL,
            potential_impact TEXT NOT NULL,
            correlation_id TEXT,
            is_demo INTEGER NOT NULL DEFAULT 1
        )
    """)

    cur.execute("""
        CREATE TABLE IF NOT EXISTS correlations (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            classification TEXT NOT NULL,
            confidence REAL NOT NULL,
            risk_score INTEGER NOT NULL,
            affected_sectors TEXT NOT NULL,
            event_ids TEXT NOT NULL,
            narrative TEXT NOT NULL,
            potential_cascading_impact TEXT NOT NULL,
            recommended_action TEXT NOT NULL,
            status TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


def seed_baseline_data(force: bool = False) -> None:
    conn = get_connection()
    cur = conn.cursor()

    if not force:
        cur.execute("SELECT COUNT(*) FROM assets")
        if cur.fetchone()[0] > 0:
            conn.close()
            return

    cur.execute("DELETE FROM assets")
    cur.execute("DELETE FROM events")
    cur.execute("DELETE FROM correlations")

    assets: List[Dict[str, Any]] = [
        {
            "id": "traffic-core-01",
            "name": "Central Traffic Management Core",
            "sector": "traffic",
            "criticality": 92,
            "ip_address": "10.24.1.10",
            "status": "warning",
            "risk_score": 78,
            "x": 38,
            "y": 46,
            "dependencies": json.dumps(["iot-gw-04", "emergency-dispatch-01", "data-hub-01"]),
            "description": "Orchestrates adaptive signal timing across 420+ urban intersections."
        },
        {
            "id": "iot-gw-04",
            "name": "Roadside IoT Gateway #04",
            "sector": "traffic",
            "criticality": 68,
            "ip_address": "10.24.18.44",
            "status": "compromised",
            "risk_score": 86,
            "x": 24,
            "y": 62,
            "dependencies": json.dumps(["traffic-core-01", "comms-tower-02"]),
            "description": "Aggregates inductive loop, LiDAR, and V2X roadside telemetry."
        },
        {
            "id": "power-sub-07",
            "name": "NorthGrid Substation 07",
            "sector": "power",
            "criticality": 96,
            "ip_address": "10.12.7.2",
            "status": "healthy",
            "risk_score": 18,
            "x": 66,
            "y": 32,
            "dependencies": json.dumps(["water-pump-02", "traffic-core-01", "data-hub-01"]),
            "description": "High-voltage SCADA distribution node supplying downtown & transit."
        },
        {
            "id": "water-pump-02",
            "name": "East Reservoir Pumping Station",
            "sector": "water",
            "criticality": 88,
            "ip_address": "10.31.2.15",
            "status": "healthy",
            "risk_score": 14,
            "x": 78,
            "y": 58,
            "dependencies": json.dumps(["power-sub-07", "data-hub-01"]),
            "description": "Automated pressure & chlorination PLC controller."
        },
        {
            "id": "comms-tower-02",
            "name": "5G Municipal Relay Spire",
            "sector": "comms",
            "criticality": 84,
            "ip_address": "10.40.0.8",
            "status": "healthy",
            "risk_score": 24,
            "x": 52,
            "y": 24,
            "dependencies": json.dumps(["iot-gw-04", "emergency-dispatch-01"]),
            "description": "Low-latency backhaul for municipal IoT and first-responder telemetry."
        },
        {
            "id": "emergency-dispatch-01",
            "name": "Emergency Dispatch & Routing",
            "sector": "emergency",
            "criticality": 98,
            "ip_address": "10.99.1.5",
            "status": "healthy",
            "risk_score": 22,
            "x": 54,
            "y": 68,
            "dependencies": json.dumps(["traffic-core-01", "comms-tower-02"]),
            "description": "Priority green-wave routing and ambulance/fire dispatch."
        },
        {
            "id": "data-hub-01",
            "name": "Civic Telemetry Data Centre",
            "sector": "comms",
            "criticality": 95,
            "ip_address": "10.10.0.1",
            "status": "healthy",
            "risk_score": 29,
            "x": 50,
            "y": 48,
            "dependencies": json.dumps(["traffic-core-01", "power-sub-07", "water-pump-02"]),
            "description": "Centralized log aggregation, ML inference, and digital twin state."
        },
    ]

    for a in assets:
        cur.execute("""
            INSERT INTO assets (id, name, sector, criticality, ip_address, status, risk_score, x, y, dependencies, description)
            VALUES (:id, :name, :sector, :criticality, :ip_address, :status, :risk_score, :x, :y, :dependencies, :description)
        """, a)

    conn.commit()
    conn.close()
