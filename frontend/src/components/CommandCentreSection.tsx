import React, { useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Cpu,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { SecurityEvent, ThreatCorrelation } from '../types/cityshield';

interface CommandCentreSectionProps {
  events: SecurityEvent[];
  correlations: ThreatCorrelation[];
  onRunScan: () => Promise<void>;
  onSimulateThreat: () => Promise<void>;
  onReset: () => Promise<void>;
  isBusy: boolean;
}

export const CommandCentreSection: React.FC<CommandCentreSectionProps> = ({
  events,
  correlations,
  onRunScan,
  onSimulateThreat,
  onReset,
  isBusy,
}) => {
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id || '');
  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];

  return (
    <section
      id="command-centre"
      className="relative min-h-screen border-t border-white/10 bg-[#07090d] px-6 py-24 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header & Action Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-xs tracking-widest text-[#2dd4bf] uppercase">
                Scene 06 — Security Command Centre
              </span>
              <span className="border border-white/15 bg-[#0d1117] px-2 py-0.5 font-mono-tech text-[10px] text-[#8a94a6]">
                DEMO DATA • SCIKIT-LEARN ISOLATION FOREST
              </span>
            </div>
            <h2 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#f0f2f5] md:text-5xl">
              CITYSHIELD <span className="font-serif-display italic font-normal text-[#2dd4bf]">INTELLIGENCE</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={onRunScan}
              disabled={isBusy}
              className="flex items-center gap-2 bg-[#2dd4bf] px-4 py-2 font-mono-tech text-xs font-medium text-[#07090d] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {isBusy ? 'RUNNING...' : 'RUN AI SCAN'}
            </button>
            <button
              onClick={onSimulateThreat}
              disabled={isBusy}
              className="flex items-center gap-2 border border-[#f59e0b]/50 bg-[#f59e0b]/10 px-4 py-2 font-mono-tech text-xs text-[#f59e0b] transition-colors hover:bg-[#f59e0b]/20 disabled:opacity-50"
            >
              <AlertOctagon className="h-3.5 w-3.5" />
              SIMULATE THREAT
            </button>
            <button
              onClick={onReset}
              disabled={isBusy}
              className="flex items-center gap-2 border border-white/15 bg-[#0d1117] px-4 py-2 font-mono-tech text-xs text-[#8a94a6] transition-colors hover:text-[#f0f2f5] disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              RESET
            </button>
          </div>
        </div>

        {/* Cross-Infrastructure Threat Correlation */}
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-2 font-mono-tech text-xs tracking-wider text-[#8a94a6] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#ef4444]" /> Cross-Infrastructure Threat Correlation
          </div>
          <div className="grid grid-cols-1 gap-4">
            {correlations.map((corr) => (
              <div
                key={corr.id}
                className="border border-[#ef4444]/30 bg-[#0d1117] p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="bg-[#ef4444]/15 px-2.5 py-1 font-mono-tech text-xs font-medium text-[#ef4444]">
                      {corr.classification.toUpperCase()}
                    </span>
                    <span className="font-mono-tech text-xs text-[#8a94a6]">
                      {corr.id} • Confidence {Math.round(corr.confidence * 100)}%
                    </span>
                  </div>
                  <div className="font-mono-tech text-sm font-medium text-[#ef4444]">
                    CORRELATED RISK: {corr.risk_score}/100
                  </div>
                </div>

                <h3 className="font-editorial mt-3 text-xl font-semibold text-[#f0f2f5]">
                  {corr.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8a94a6]">{corr.narrative}</p>

                <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/10 pt-4 md:grid-cols-2">
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#f59e0b] uppercase">
                      Potential Cascading Impact
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#8a94a6]">
                      {corr.potential_cascading_impact}
                    </p>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#2dd4bf] uppercase">
                      Recommended Response
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#8a94a6]">
                      {corr.recommended_action}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Event Stream + Explainable AI Risk Breakdown */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Event Stream */}
          <div className="border border-white/10 bg-[#0d1117] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-mono-tech text-xs text-[#8a94a6] uppercase">
                <Activity className="h-3.5 w-3.5 text-[#2dd4bf]" /> Live Anomaly & Telemetry Stream
              </span>
              <span className="font-mono-tech text-[11px] text-[#8a94a6]">
                {events.length} EVENTS
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {events.map((ev) => {
                const isSelected = selectedEvent?.id === ev.id;
                const badgeColor =
                  ev.classification === 'Confirmed Cyberattack'
                    ? 'text-[#ef4444] bg-[#ef4444]/10'
                    : ev.classification === 'Detected Anomaly'
                    ? 'text-[#f59e0b] bg-[#f59e0b]/10'
                    : 'text-[#2dd4bf] bg-[#2dd4bf]/10';

                return (
                  <button
                    key={ev.id}
                    onClick={() => setSelectedEventId(ev.id)}
                    className={`flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-white/[0.03] px-2 -mx-2' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-tech text-xs text-[#8a94a6]">{ev.id}</span>
                        <span className={`px-2 py-0.5 font-mono-tech text-[10px] ${badgeColor}`}>
                          {ev.classification}
                        </span>
                      </div>
                      <div className="font-editorial mt-1 truncate text-sm font-medium text-[#f0f2f5]">
                        {ev.event_type} <span className="text-[#8a94a6]">• {ev.asset_id}</span>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="font-mono-tech text-sm font-medium text-[#f0f2f5]">
                        {ev.risk_score}
                        <span className="text-[11px] text-[#8a94a6]">/100</span>
                      </div>
                      <div className="font-mono-tech text-[10px] text-[#8a94a6]">
                        {ev.packet_rate} pkt/s
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Explainable AI Risk Scoring Panel */}
          <div className="border border-white/10 bg-[#0d1117] p-6 lg:col-span-5">
            <div className="flex items-center gap-2 font-mono-tech text-xs text-[#8a94a6] uppercase">
              <Cpu className="h-3.5 w-3.5 text-[#2dd4bf]" /> Explainable AI Risk Attribution
            </div>

            {selectedEvent ? (
              <div className="mt-4">
                <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
                  <div>
                    <div className="font-mono-tech text-xs text-[#8a94a6]">{selectedEvent.id}</div>
                    <h3 className="font-editorial mt-1 text-xl font-semibold text-[#f0f2f5]">
                      {selectedEvent.event_type}
                    </h3>
                  </div>
                  <div className="font-mono-tech text-3xl font-semibold text-[#2dd4bf]">
                    {selectedEvent.risk_score}
                  </div>
                </div>

                <p className="mt-4 text-xs leading-relaxed text-[#8a94a6]">
                  {selectedEvent.explanation}
                </p>

                <div className="mt-5 space-y-3">
                  {Object.entries(selectedEvent.risk_breakdown).map(([key, item]) => (
                    <div key={key}>
                      <div className="flex justify-between font-mono-tech text-[11px]">
                        <span className="text-[#8a94a6] uppercase">
                          {key.replace(/_/g, ' ')} ({item.weight})
                        </span>
                        <span className="text-[#f0f2f5]">+{item.contribution} pts</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-white/5">
                        <div
                          className="h-full bg-[#2dd4bf]"
                          style={{ width: `${Math.min(item.contribution * 3.5, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="font-mono-tech text-[11px] text-[#f59e0b] uppercase">
                    Potential Infrastructure Impact
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#8a94a6]">
                    {selectedEvent.potential_impact}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-8 text-sm text-[#8a94a6]">Select an event to inspect.</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
