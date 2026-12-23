export type SectorType = 'traffic' | 'power' | 'water' | 'comms' | 'emergency';

export interface CityAsset {
  id: string;
  name: string;
  sector: SectorType;
  criticality: number;
  ip_address: string;
  status: 'healthy' | 'warning' | 'compromised';
  risk_score: number;
  x: number;
  y: number;
  dependencies: string[];
  description: string;
}

export interface RiskBreakdownItem {
  value: number;
  weight: string;
  contribution: number;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  asset_id: string;
  event_type: string;
  classification: 'Confirmed Cyberattack' | 'Detected Anomaly' | 'Normal Telemetry';
  severity: number;
  risk_score: number;
  anomaly_score: number;
  packet_rate: number;
  bytes_transferred: number;
  failed_logins: number;
  unusual_port: boolean;
  explanation: string;
  risk_breakdown: Record<string, RiskBreakdownItem>;
  potential_impact: string;
  correlation_id: string | null;
  is_demo: boolean;
}

export interface ThreatCorrelation {
  id: string;
  title: string;
  classification: 'Confirmed Cyberattack' | 'Detected Anomaly';
  confidence: number;
  risk_score: number;
  affected_sectors: SectorType[];
  event_ids: string[];
  narrative: string;
  potential_cascading_impact: string;
  recommended_action: string;
  status: string;
}
