import type { CityAsset, SecurityEvent, ThreatCorrelation } from '../types/cityshield';

const API_BASE = '/api';

export async function fetchAssets(): Promise<CityAsset[]> {
  const res = await fetch(`${API_BASE}/assets`);
  if (!res.ok) throw new Error('Failed to fetch assets');
  const data = await res.json();
  return data.assets;
}

export async function fetchEvents(): Promise<SecurityEvent[]> {
  const res = await fetch(`${API_BASE}/events`);
  if (!res.ok) throw new Error('Failed to fetch events');
  const data = await res.json();
  return data.events;
}

export async function fetchCorrelations(): Promise<ThreatCorrelation[]> {
  const res = await fetch(`${API_BASE}/correlations`);
  if (!res.ok) throw new Error('Failed to fetch correlations');
  const data = await res.json();
  return data.correlations;
}

export async function triggerMlScan(): Promise<{ event_id: string; classification: string; risk_score: number }> {
  const res = await fetch(`${API_BASE}/scan`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to trigger ML scan');
  const data = await res.json();
  return data.scan_result;
}

export async function simulateThreat(): Promise<{ simulated_event_id: string; risk_score: number }> {
  const res = await fetch(`${API_BASE}/simulate-threat`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to simulate threat');
  return res.json();
}

export async function resetDemoData(): Promise<void> {
  const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to reset demo data');
}
