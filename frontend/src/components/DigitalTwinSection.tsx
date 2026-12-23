import React, { useState } from 'react';
import { Activity, AlertTriangle, GitBranch, Layers, MapPin, ShieldCheck } from 'lucide-react';
import type { CityAsset, SectorType } from '../types/cityshield';

interface DigitalTwinSectionProps {
  assets: CityAsset[];
}

const SECTORS: { id: 'all' | SectorType; label: string }[] = [
  { id: 'all', label: 'All Sectors' },
  { id: 'traffic', label: 'Traffic' },
  { id: 'power', label: 'Power Grid' },
  { id: 'water', label: 'Water' },
  { id: 'comms', label: 'Comms & Data' },
  { id: 'emergency', label: 'Emergency' },
];

export const DigitalTwinSection: React.FC<DigitalTwinSectionProps> = ({ assets }) => {
  const [selectedSector, setSelectedSector] = useState<'all' | SectorType>('all');
  const [selectedAssetId, setSelectedAssetId] = useState<string>('iot-gw-04');
  const [showCascading, setShowCascading] = useState<boolean>(true);
  const [showRealMap, setShowRealMap] = useState(false);

  const selectedAsset = assets.find((a) => a.id === selectedAssetId) || assets[0];

  const isHighlighted = (asset: CityAsset) =>
    selectedSector === 'all' || asset.sector === selectedSector;

  const isDependencyOfSelected = (assetId: string) =>
    selectedAsset?.dependencies.includes(assetId);

  return (
    <section
      id="digital-twin"
      className="relative min-h-screen border-t border-white/10 bg-[#07090d] px-6 py-24 md:px-12"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
          <div>
            <div className="font-mono-tech text-xs tracking-widest text-[#2dd4bf] uppercase">
              Scene 05 — Interactive Digital Twin
            </div>
            <h2 className="font-editorial mt-2 text-4xl font-semibold tracking-tight text-[#f0f2f5] md:text-5xl">
              THE CITY <span className="font-serif-display italic font-normal text-[#2dd4bf]">DIGITAL TWIN</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#8a94a6]">
              Explore infrastructure dependencies, inspect individual asset risk levels, and
              visualize potential cascading impacts across connected urban systems.
            </p>
          </div>

          {/* Sector Filter */}
          <div className="flex flex-wrap gap-2">
            {SECTORS.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSector(s.id)}
                className={`px-3 py-1.5 font-mono-tech text-xs transition-colors ${
                  selectedSector === s.id
                    ? 'bg-[#2dd4bf] text-[#07090d] font-medium'
                    : 'border border-white/10 bg-[#0d1117] text-[#8a94a6] hover:text-[#f0f2f5]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Digital Twin Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive Topology Map */}
          <div className="relative overflow-hidden border border-white/10 bg-[#0d1117] p-4 lg:col-span-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowRealMap(false)}
                  aria-pressed={!showRealMap}
                  className={`flex items-center gap-2 border px-2.5 py-1.5 font-mono-tech text-[11px] transition-colors ${
                    !showRealMap
                      ? 'border-[#2dd4bf]/50 bg-[#2dd4bf]/10 text-[#2dd4bf]'
                      : 'border-white/10 text-[#8a94a6] hover:text-[#f0f2f5]'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" /> DEPENDENCY GRAPH
                </button>
                <button
                  onClick={() => setShowRealMap(true)}
                  aria-pressed={showRealMap}
                  className={`flex items-center gap-2 border px-2.5 py-1.5 font-mono-tech text-[11px] transition-colors ${
                    showRealMap
                      ? 'border-[#2dd4bf]/50 bg-[#2dd4bf]/10 text-[#2dd4bf]'
                      : 'border-white/10 text-[#8a94a6] hover:text-[#f0f2f5]'
                  }`}
                >
                  <MapPin className="h-3.5 w-3.5" /> MUMBAI MAP
                </button>
              </div>
              {!showRealMap && (
                <button
                  onClick={() => setShowCascading(!showCascading)}
                  className={`flex items-center gap-1.5 border px-2.5 py-1 font-mono-tech text-[11px] transition-colors ${
                    showCascading
                      ? 'border-[#f59e0b]/50 bg-[#f59e0b]/10 text-[#f59e0b]'
                      : 'border-white/10 text-[#8a94a6]'
                  }`}
                >
                  <GitBranch className="h-3 w-3" />
                  {showCascading ? 'Cascading Impact: ON' : 'Cascading Impact: OFF'}
                </button>
              )}
            </div>

            {showRealMap ? (
              <div className="relative h-[420px] w-full overflow-hidden bg-[#0d1117]">
                <iframe
                  title="OpenStreetMap centered on Mumbai, India"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=72.77%2C18.93%2C73.02%2C19.22&layer=mapnik&marker=19.076%2C72.8777"
                  className="pointer-events-none absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="pointer-events-none absolute top-3 left-3 rounded border border-white/15 bg-[#07090d]/90 px-2.5 py-1.5 font-mono-tech text-[10px] tracking-wide text-[#f59e0b]">
                  SIMULATED ASSET POSITIONS · NOT GPS
                </div>
                {assets.map((asset) => {
                  const colorClass =
                    asset.status === 'compromised'
                      ? 'border-[#ef4444] bg-[#ef4444]'
                      : asset.status === 'warning'
                        ? 'border-[#f59e0b] bg-[#f59e0b]'
                        : 'border-[#2dd4bf] bg-[#2dd4bf]';
                  const issueLabel =
                    asset.status === 'compromised'
                      ? 'COMPROMISED'
                      : asset.status === 'warning'
                        ? 'WARNING'
                        : 'HEALTHY';

                  return (
                    <button
                      key={asset.id}
                      type="button"
                      title={`${asset.name} — ${issueLabel}, risk ${asset.risk_score}/100`}
                      aria-label={`Select ${asset.name}: ${issueLabel}, risk ${asset.risk_score} out of 100`}
                      onClick={() => setSelectedAssetId(asset.id)}
                      className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      style={{
                        left: `${asset.x}%`,
                        top: `${(asset.y / 85) * 100}%`,
                        opacity: isHighlighted(asset) ? 1 : 0.35,
                      }}
                    >
                      <span className={`h-3.5 w-3.5 rounded-full border-2 shadow-[0_0_12px_currentColor] ${colorClass}`} />
                      <span className="whitespace-nowrap rounded border border-white/10 bg-[#07090d]/90 px-1.5 py-0.5 font-mono-tech text-[9px] text-white">
                        {asset.name.split(' ').slice(0, 2).join(' ')} · {issueLabel} · {asset.risk_score}
                      </span>
                    </button>
                  );
                })}
                <a
                  href="https://www.openstreetmap.org/?mlat=19.076&mlon=72.8777#map=13/19.076/72.8777"
                  target="_blank"
                  rel="noreferrer"
                  className="absolute right-3 bottom-3 z-20 border border-white/20 bg-[#07090d]/90 px-2.5 py-1.5 font-mono-tech text-[10px] text-white hover:border-[#2dd4bf] hover:text-[#2dd4bf]"
                >
                  OPEN INTERACTIVE MAP ↗
                </a>
              </div>
            ) : (
            <svg viewBox="0 0 100 85" className="h-[420px] w-full bg-blueprint-grid">
              {/* Dependency Links */}
              {assets.map((asset) =>
                asset.dependencies.map((depId) => {
                  const target = assets.find((a) => a.id === depId);
                  if (!target) return null;
                  const isSelectedLink =
                    selectedAsset &&
                    (asset.id === selectedAsset.id || target.id === selectedAsset.id);
                  const isThreatLink =
                    asset.status !== 'healthy' || target.status !== 'healthy';

                  return (
                    <line
                      key={`${asset.id}-${depId}`}
                      x1={asset.x}
                      y1={asset.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={
                        showCascading && isSelectedLink && isThreatLink
                          ? '#f59e0b'
                          : isSelectedLink
                          ? '#2dd4bf'
                          : '#334155'
                      }
                      strokeWidth={isSelectedLink ? 0.65 : 0.3}
                      strokeDasharray={isSelectedLink && showCascading ? '1.5 1' : undefined}
                      strokeOpacity={isSelectedLink ? 0.9 : 0.35}
                    />
                  );
                })
              )}

              {/* Asset Nodes */}
              {assets.map((asset) => {
                const active = isHighlighted(asset);
                const isSelected = selectedAsset?.id === asset.id;
                const isDep = isDependencyOfSelected(asset.id);

                const color =
                  asset.status === 'compromised'
                    ? '#ef4444'
                    : asset.status === 'warning'
                    ? '#f59e0b'
                    : '#2dd4bf';

                return (
                  <g
                    key={asset.id}
                    className="cursor-pointer transition-opacity duration-300"
                    style={{ opacity: active ? 1 : 0.25 }}
                    onClick={() => setSelectedAssetId(asset.id)}
                  >
                    {isSelected && (
                      <circle
                        cx={asset.x}
                        cy={asset.y}
                        r={4.6}
                        fill="none"
                        stroke={color}
                        strokeWidth={0.4}
                        strokeOpacity={0.8}
                      />
                    )}
                    {showCascading && isDep && selectedAsset?.status !== 'healthy' && (
                      <circle
                        cx={asset.x}
                        cy={asset.y}
                        r={3.8}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth={0.35}
                        strokeDasharray="1 0.8"
                      />
                    )}
                    <circle cx={asset.x} cy={asset.y} r={2.2} fill={color} />
                    <text
                      x={asset.x}
                      y={asset.y + 4.8}
                      textAnchor="middle"
                      fill="#f0f2f5"
                      fontSize="2.2"
                      className="font-mono-tech"
                    >
                      {asset.name.split(' ').slice(0, 2).join(' ')}
                    </text>
                  </g>
                );
              })}
            </svg>
            )}
          </div>

          {/* Asset Inspector Panel */}
          <div className="flex flex-col justify-between border border-white/10 bg-[#0d1117] p-6 lg:col-span-4">
            {selectedAsset ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs text-[#8a94a6] uppercase">
                    {selectedAsset.sector} • {selectedAsset.ip_address}
                  </span>
                  <span
                    className={`px-2 py-0.5 font-mono-tech text-[11px] uppercase ${
                      selectedAsset.status === 'compromised'
                        ? 'bg-[#ef4444]/15 text-[#ef4444]'
                        : selectedAsset.status === 'warning'
                        ? 'bg-[#f59e0b]/15 text-[#f59e0b]'
                        : 'bg-[#2dd4bf]/15 text-[#2dd4bf]'
                    }`}
                  >
                    {selectedAsset.status}
                  </span>
                </div>

                <h3 className="font-editorial mt-3 text-2xl font-semibold text-[#f0f2f5]">
                  {selectedAsset.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8a94a6]">
                  {selectedAsset.description}
                </p>

                {/* Metrics */}
                <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-4">
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#8a94a6]">RISK SCORE</div>
                    <div className="font-mono-tech mt-1 text-2xl font-medium text-[#f0f2f5]">
                      {selectedAsset.risk_score}
                      <span className="text-xs text-[#8a94a6]">/100</span>
                    </div>
                  </div>
                  <div>
                    <div className="font-mono-tech text-[11px] text-[#8a94a6]">CRITICALITY</div>
                    <div className="font-mono-tech mt-1 text-2xl font-medium text-[#f0f2f5]">
                      {selectedAsset.criticality}
                      <span className="text-xs text-[#8a94a6]">/100</span>
                    </div>
                  </div>
                </div>

                {/* Cascading Dependencies */}
                <div className="mt-5">
                  <div className="font-mono-tech text-xs text-[#8a94a6] uppercase">
                    Connected Dependencies ({selectedAsset.dependencies.length})
                  </div>
                  <div className="mt-2 space-y-2">
                    {selectedAsset.dependencies.map((depId) => {
                      const dep = assets.find((a) => a.id === depId);
                      if (!dep) return null;
                      return (
                        <button
                          key={depId}
                          onClick={() => setSelectedAssetId(depId)}
                          className="flex w-full items-center justify-between border border-white/10 bg-[#07090d] px-3 py-2 text-left transition-colors hover:border-[#2dd4bf]/50"
                        >
                          <span className="text-xs text-[#f0f2f5]">{dep.name}</span>
                          <span className="font-mono-tech text-[11px] text-[#8a94a6]">
                            Risk {dep.risk_score}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedAsset.status !== 'healthy' && (
                  <div className="mt-5 border-l-2 border-[#f59e0b] bg-[#f59e0b]/5 p-3">
                    <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#f59e0b]">
                      <AlertTriangle className="h-3.5 w-3.5" /> POTENTIAL CASCADING IMPACT (SIMULATED)
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#8a94a6]">
                      If compromised, downstream dependencies may experience telemetry spoofing or
                      routing delays. This is a predicted risk model, not an actual outage.
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[#8a94a6]">
                Select an asset on the map to inspect.
              </div>
            )}

            <div className="mt-6 flex items-center gap-2 font-mono-tech text-[11px] text-[#8a94a6]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#2dd4bf]" />
              Live Digital Twin synced with CityShield SQLite state
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
