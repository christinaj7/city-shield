import json
import uuid
from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import init_db, seed_baseline_data, get_connection
from .ml_engine import seed_initial_events, run_ml_scan, ml_engine

app = FastAPI(
    title="CityShield AI — Smart City Cyber Risk Detection API",
    description="Demo cybersecurity intelligence backend using Scikit-learn Isolation Forest and SQLite.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    init_db()
    seed_baseline_data(force=False)
    seed_initial_events()


@app.get("/api/health")
def health_check():
    return {"status": "online", "mode": "DEMO DATA", "ml_model": "IsolationForest"}


@app.get("/api/assets")
def get_assets():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM assets ORDER BY criticality DESC")
    rows = cur.fetchall()
    conn.close()

    assets = []
    for r in rows:
        assets.append({
            "id": r["id"],
            "name": r["name"],
            "sector": r["sector"],
            "criticality": r["criticality"],
            "ip_address": r["ip_address"],
            "status": r["status"],
            "risk_score": r["risk_score"],
            "x": r["x"],
            "y": r["y"],
            "dependencies": json.loads(r["dependencies"]),
            "description": r["description"],
        })
    return {"demo_data": True, "assets": assets}


@app.get("/api/events")
def get_events():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM events ORDER BY timestamp DESC LIMIT 25")
    rows = cur.fetchall()
    conn.close()

    events = []
    for r in rows:
        events.append({
            "id": r["id"],
            "timestamp": r["timestamp"],
            "asset_id": r["asset_id"],
            "event_type": r["event_type"],
            "classification": r["classification"],
            "severity": r["severity"],
            "risk_score": r["risk_score"],
            "anomaly_score": r["anomaly_score"],
            "packet_rate": r["packet_rate"],
            "bytes_transferred": r["bytes_transferred"],
            "failed_logins": r["failed_logins"],
            "unusual_port": bool(r["unusual_port"]),
            "explanation": r["explanation"],
            "risk_breakdown": json.loads(r["risk_breakdown"]),
            "potential_impact": r["potential_impact"],
            "correlation_id": r["correlation_id"],
            "is_demo": bool(r["is_demo"]),
        })
    return {"demo_data": True, "events": events}


@app.get("/api/correlations")
def get_correlations():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM correlations")
    rows = cur.fetchall()
    conn.close()

    correlations = []
    for r in rows:
        correlations.append({
            "id": r["id"],
            "title": r["title"],
            "classification": r["classification"],
            "confidence": r["confidence"],
            "risk_score": r["risk_score"],
            "affected_sectors": json.loads(r["affected_sectors"]),
            "event_ids": json.loads(r["event_ids"]),
            "narrative": r["narrative"],
            "potential_cascading_impact": r["potential_cascading_impact"],
            "recommended_action": r["recommended_action"],
            "status": r["status"],
        })
    return {"demo_data": True, "correlations": correlations}


@app.post("/api/scan")
def trigger_scan():
    result = run_ml_scan()
    return {"demo_data": True, "scan_result": result}


@app.post("/api/simulate-threat")
def simulate_threat():
    """Injects a synthetic anomaly on Water Reservoir Pumping Station for live demonstration."""
    conn = get_connection()
    cur = conn.cursor()

    asset_id = "water-pump-02"
    cur.execute("SELECT criticality, dependencies FROM assets WHERE id = ?", (asset_id,))
    row = cur.fetchone()
    crit = row["criticality"] if row else 88
    deps = json.loads(row["dependencies"]) if row else []

    _, deviation = ml_engine.evaluate_telemetry(1680, 310000, 9, 1)
    risk_score, breakdown = ml_engine.compute_explainable_risk(
        severity=86,
        asset_criticality=crit,
        deviation=deviation,
        frequency=4,
        affected_assets_count=len(deps) + 1,
        potential_impact_score=84,
    )

    evt_id = f"EVT-{str(uuid.uuid4())[:4].upper()}"
    cur.execute("""
        INSERT INTO events (
            id, timestamp, asset_id, event_type, classification, severity,
            risk_score, anomaly_score, packet_rate, bytes_transferred,
            failed_logins, unusual_port, explanation, risk_breakdown,
            potential_impact, correlation_id, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    """, (
        evt_id, datetime.now(timezone.utc).isoformat(), asset_id,
        "Unauthorized PLC Command Burst", "Detected Anomaly", 86,
        risk_score, deviation, 1680, 310000, 9, 1,
        "Isolation Forest flagged 5.2x normal packet rate and 9 failed Modbus/TCP auth attempts on East Reservoir Pumping Station.",
        json.dumps(breakdown),
        "Potential pressure variance in East District water mains if unmitigated (Simulated).",
        None
    ))

    cur.execute("UPDATE assets SET status = 'warning', risk_score = ? WHERE id = ?", (risk_score, asset_id))
    conn.commit()
    conn.close()
    return {"demo_data": True, "simulated_event_id": evt_id, "risk_score": risk_score}


@app.post("/api/reset")
def reset_demo():
    seed_baseline_data(force=True)
    seed_initial_events()
    return {"demo_data": True, "status": "reset_complete"}
