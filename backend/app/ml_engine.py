import json
import uuid
from datetime import datetime, timezone
from typing import Dict, Any, List, Tuple
import numpy as np
from sklearn.ensemble import IsolationForest

from .database import get_connection


class CityShieldMLEngine:
    """
    Hybrid AI Anomaly Detection & Explainable Risk Scoring Engine.
    Combines Scikit-learn Isolation Forest with deterministic rule-based correlation.
    All telemetry is synthetic DEMO DATA.
    """

    def __init__(self) -> None:
        self.model = IsolationForest(
            n_estimators=100,
            contamination=0.12,
            random_state=42,
        )
        self._train_baseline()

    def _train_baseline(self) -> None:
        rng = np.random.default_rng(42)
        # Normal smart-city telemetry: [packet_rate, bytes_transferred, failed_logins, unusual_port]
        normal_packets = rng.normal(loc=320, scale=65, size=300).clip(80, 600)
        normal_bytes = rng.normal(loc=42000, scale=9000, size=300).clip(10000, 80000)
        normal_logins = rng.poisson(lam=0.2, size=300).clip(0, 2)
        normal_ports = rng.choice([0, 1], size=300, p=[0.97, 0.03])

        X_train = np.column_stack([normal_packets, normal_bytes, normal_logins, normal_ports])
        self.model.fit(X_train)

    def evaluate_telemetry(
        self,
        packet_rate: int,
        bytes_transferred: int,
        failed_logins: int,
        unusual_port: int,
    ) -> Tuple[bool, float]:
        """Returns (is_anomaly, deviation_score_0_to_1)."""
        X = np.array([[packet_rate, bytes_transferred, failed_logins, unusual_port]])
        pred = self.model.predict(X)[0]  # -1 for anomaly, 1 for normal
        raw_score = self.model.decision_function(X)[0]  # lower = more anomalous
        # Map decision_function roughly [-0.35, 0.25] -> [1.0, 0.0]
        deviation = float(np.clip((0.20 - raw_score) / 0.50, 0.05, 0.99))
        return (pred == -1 or unusual_port == 1 or failed_logins >= 5), round(deviation, 3)

    def compute_explainable_risk(
        self,
        severity: int,
        asset_criticality: int,
        deviation: float,
        frequency: int,
        affected_assets_count: int,
        potential_impact_score: int,
    ) -> Tuple[int, Dict[str, Any]]:
        """
        Computes a 0-100 risk score with full factor attribution.
        """
        w_sev = 0.22 * severity
        w_crit = 0.18 * asset_criticality
        w_dev = 0.25 * (deviation * 100)
        w_freq = 0.10 * min(frequency * 15, 100)
        w_aff = 0.10 * min(affected_assets_count * 25, 100)
        w_imp = 0.15 * potential_impact_score

        total = int(np.clip(round(w_sev + w_crit + w_dev + w_freq + w_aff + w_imp), 0, 100))

        breakdown = {
            "event_severity": {"value": severity, "weight": "22%", "contribution": round(w_sev, 1)},
            "asset_criticality": {"value": asset_criticality, "weight": "18%", "contribution": round(w_crit, 1)},
            "behaviour_deviation": {"value": round(deviation * 100, 1), "weight": "25%", "contribution": round(w_dev, 1)},
            "event_frequency": {"value": frequency, "weight": "10%", "contribution": round(w_freq, 1)},
            "affected_assets": {"value": affected_assets_count, "weight": "10%", "contribution": round(w_aff, 1)},
            "potential_impact": {"value": potential_impact_score, "weight": "15%", "contribution": round(w_imp, 1)},
        }
        return total, breakdown


ml_engine = CityShieldMLEngine()


def seed_initial_events() -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM events")
    if cur.fetchone()[0] > 0:
        conn.close()
        return

    now = datetime.now(timezone.utc)
    corr_id = "CORR-2026-084"

    events_spec = [
        {
            "id": "EVT-1041",
            "timestamp": now.isoformat(),
            "asset_id": "traffic-core-01",
            "event_type": "Suspicious Privileged Login",
            "classification": "Confirmed Cyberattack",
            "severity": 82,
            "packet_rate": 410,
            "bytes_transferred": 58200,
            "failed_logins": 14,
            "unusual_port": 0,
            "explanation": "14 failed SSH/API authentication attempts followed by an off-hours token grant on Central Traffic Management Core.",
            "potential_impact": "Potential disruption to adaptive signal timing across 420+ intersections and delayed Emergency Dispatch green-wave routing.",
            "correlation_id": corr_id,
        },
        {
            "id": "EVT-1042",
            "timestamp": now.isoformat(),
            "asset_id": "iot-gw-04",
            "event_type": "Anomalous Outbound Beaconing",
            "classification": "Confirmed Cyberattack",
            "severity": 88,
            "packet_rate": 1420,
            "bytes_transferred": 245000,
            "failed_logins": 2,
            "unusual_port": 1,
            "explanation": "Isolation Forest flagged 4.4x normal packet rate on non-standard port 4444 communicating with an unverified external endpoint.",
            "potential_impact": "Potential lateral movement into 5G Municipal Relay Spire and spoofing of roadside LiDAR/V2X telemetry.",
            "correlation_id": corr_id,
        },
        {
            "id": "EVT-1043",
            "timestamp": now.isoformat(),
            "asset_id": "data-hub-01",
            "event_type": "Elevated Telemetry Sync Latency",
            "classification": "Detected Anomaly",
            "severity": 34,
            "packet_rate": 580,
            "bytes_transferred": 79000,
            "failed_logins": 0,
            "unusual_port": 0,
            "explanation": "Minor statistical deviation in batch ingestion volume from East Reservoir; no malicious signatures observed.",
            "potential_impact": "Potential 15-second delay in historical log indexing (no operational outage).",
            "correlation_id": None,
        },
    ]

    for ev in events_spec:
        cur.execute("SELECT criticality, dependencies FROM assets WHERE id = ?", (ev["asset_id"],))
        row = cur.fetchone()
        crit = row["criticality"] if row else 70
        deps = json.loads(row["dependencies"]) if row else []

        _, deviation = ml_engine.evaluate_telemetry(
            ev["packet_rate"], ev["bytes_transferred"], ev["failed_logins"], ev["unusual_port"]
        )
        risk_score, breakdown = ml_engine.compute_explainable_risk(
            severity=ev["severity"],
            asset_criticality=crit,
            deviation=deviation,
            frequency=3 if ev["correlation_id"] else 1,
            affected_assets_count=len(deps) + 1,
            potential_impact_score=85 if ev["correlation_id"] else 25,
        )

        cur.execute("""
            INSERT INTO events (
                id, timestamp, asset_id, event_type, classification, severity,
                risk_score, anomaly_score, packet_rate, bytes_transferred,
                failed_logins, unusual_port, explanation, risk_breakdown,
                potential_impact, correlation_id, is_demo
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
        """, (
            ev["id"], ev["timestamp"], ev["asset_id"], ev["event_type"], ev["classification"],
            ev["severity"], risk_score, deviation, ev["packet_rate"], ev["bytes_transferred"],
            ev["failed_logins"], ev["unusual_port"], ev["explanation"], json.dumps(breakdown),
            ev["potential_impact"], ev["correlation_id"]
        ))

    cur.execute("""
        INSERT INTO correlations (
            id, title, classification, confidence, risk_score,
            affected_sectors, event_ids, narrative,
            potential_cascading_impact, recommended_action, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        corr_id,
        "Cross-Infrastructure Traffic & IoT Lateral Movement",
        "Confirmed Cyberattack",
        0.94,
        87,
        json.dumps(["traffic", "comms", "emergency"]),
        json.dumps(["EVT-1041", "EVT-1042"]),
        "A suspicious privileged login on Central Traffic Management Core (EVT-1041) was followed within 90 seconds by anomalous outbound beaconing on Roadside IoT Gateway #04 (EVT-1042).",
        "Potential Cascading Impact (Simulated): Signal desynchronization in Sector 4 could delay Emergency Dispatch green-wave routing by up to 4.5 minutes.",
        "Isolate Roadside IoT Gateway #04, revoke active session tokens on Traffic Core, and enable fallback static signal timing.",
        "Active Investigation",
    ))

    conn.commit()
    conn.close()


def run_ml_scan() -> Dict[str, Any]:
    """Generates a fresh synthetic telemetry sample, evaluates it with Isolation Forest, and stores it."""
    conn = get_connection()
    cur = conn.cursor()

    rng = np.random.default_rng()
    packet_rate = int(rng.normal(340, 80))
    bytes_transferred = int(rng.normal(45000, 12000))
    failed_logins = int(rng.poisson(0.4))
    unusual_port = 0

    is_anom, deviation = ml_engine.evaluate_telemetry(
        packet_rate, bytes_transferred, failed_logins, unusual_port
    )

    asset_id = "power-sub-07"
    cur.execute("SELECT criticality, dependencies FROM assets WHERE id = ?", (asset_id,))
    row = cur.fetchone()
    crit = row["criticality"] if row else 90
    deps = json.loads(row["dependencies"]) if row else []

    severity = 48 if is_anom else 16
    risk_score, breakdown = ml_engine.compute_explainable_risk(
        severity=severity,
        asset_criticality=crit,
        deviation=deviation,
        frequency=1,
        affected_assets_count=len(deps),
        potential_impact_score=40 if is_anom else 12,
    )

    evt_id = f"EVT-{str(uuid.uuid4())[:4].upper()}"
    classification = "Detected Anomaly" if is_anom else "Normal Telemetry"
    explanation = (
        f"Isolation Forest detected mild telemetry drift ({packet_rate} pkt/s) on NorthGrid Substation 07."
        if is_anom
        else f"Routine SCADA heartbeat verified ({packet_rate} pkt/s, {bytes_transferred} B). Behaviour within baseline."
    )

    cur.execute("""
        INSERT INTO events (
            id, timestamp, asset_id, event_type, classification, severity,
            risk_score, anomaly_score, packet_rate, bytes_transferred,
            failed_logins, unusual_port, explanation, risk_breakdown,
            potential_impact, correlation_id, is_demo
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    """, (
        evt_id, datetime.now(timezone.utc).isoformat(), asset_id,
        "ML Telemetry Scan", classification, severity, risk_score, deviation,
        packet_rate, bytes_transferred, failed_logins, unusual_port,
        explanation, json.dumps(breakdown),
        "Potential minor load-balancing telemetry delay (no outage)." if is_anom else "None.",
        None
    ))

    conn.commit()
    conn.close()
    return {"event_id": evt_id, "classification": classification, "risk_score": risk_score}
