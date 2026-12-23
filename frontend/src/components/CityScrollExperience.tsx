import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Activity, AlertTriangle, ArrowRight, Cpu, Radio, ShieldAlert, Zap } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface NodeInfo {
  id: string;
  label: string;
  sector: string;
  x: number;
  y: number;
  detail: string;
  status: 'healthy' | 'warning' | 'compromised';
}

const CITY_NODES: NodeInfo[] = [
  {
    id: 'comms-tower-02',
    label: '5G Municipal Relay Spire',
    sector: 'Communications',
    x: 520,
    y: 165,
    detail: 'Low-latency backhaul • 1.4 Gbps',
    status: 'healthy',
  },
  {
    id: 'power-sub-07',
    label: 'NorthGrid Substation 07',
    sector: 'Electricity Grid',
    x: 730,
    y: 230,
    detail: 'SCADA Load: 74% • Nominal',
    status: 'healthy',
  },
  {
    id: 'data-hub-01',
    label: 'Civic Telemetry Data Centre',
    sector: 'Core Intelligence',
    x: 500,
    y: 330,
    detail: 'ML Inference Active • 42k events/s',
    status: 'healthy',
  },
  {
    id: 'traffic-core-01',
    label: 'Central Traffic Management Core',
    sector: 'Traffic',
    x: 340,
    y: 310,
    detail: '420 Intersections • Privileged Login Alert',
    status: 'warning',
  },
  {
    id: 'iot-gw-04',
    label: 'Roadside IoT Gateway #04',
    sector: 'IoT Edge',
    x: 205,
    y: 430,
    detail: 'Anomalous Outbound Beaconing • Port 4444',
    status: 'compromised',
  },
  {
    id: 'water-pump-02',
    label: 'East Reservoir Pumping Station',
    sector: 'Water Utilities',
    x: 790,
    y: 410,
    detail: 'PLC Pressure: 62 PSI • Nominal',
    status: 'healthy',
  },
  {
    id: 'emergency-dispatch-01',
    label: 'Emergency Dispatch & Routing',
    sector: 'Emergency Services',
    x: 545,
    y: 470,
    detail: 'Green-Wave Routing Standby',
    status: 'healthy',
  },
];

const PIPELINE_STEPS = [
  { num: '01', title: 'Collect', desc: 'Ingest network logs & infrastructure telemetry' },
  { num: '02', title: 'Analyse', desc: 'Isolation Forest ML detects behavioural drift' },
  { num: '03', title: 'Correlate', desc: 'Link cross-sector anomalies into one thread' },
  { num: '04', title: 'Score', desc: 'Compute explainable 0–100 risk attribution' },
  { num: '05', title: 'Predict', desc: 'Map potential cascading infrastructure impact' },
];

export const CityScrollExperience: React.FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeScene, setActiveScene] = useState<number>(1);
  const [selectedNode, setSelectedNode] = useState<NodeInfo | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.1,
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.25) setActiveScene(1);
            else if (p < 0.52) setActiveScene(2);
            else if (p < 0.78) setActiveScene(3);
            else setActiveScene(4);
          },
        },
      });

      // Scene 1 -> Scene 2: Camera zooms into the city, network conduits illuminate
      tl.to('.city-camera-group', { scale: 1.16, x: -30, y: -20, transformOrigin: '50% 50%', duration: 1 }, 0)
        .to('.scene-1-copy', { opacity: 0, y: -30, duration: 0.4 }, 0.35)
        .fromTo('.scene-2-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 0.6)
        .to('.network-layer', { opacity: 1, duration: 0.6 }, 0.5)
        .to('.city-buildings-bg', { opacity: 0.35, duration: 0.6 }, 0.5)

        // Scene 2 -> Scene 3: Threat emerges on IoT Gateway #04 -> Traffic Core
        .to('.scene-2-copy', { opacity: 0, y: -30, duration: 0.4 }, 1.35)
        .fromTo('.scene-3-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 1.6)
        .to('.city-camera-group', { scale: 1.32, x: 95, y: -35, duration: 1 }, 1.4)
        .to('.threat-layer', { opacity: 1, duration: 0.5 }, 1.55)
        .fromTo('.threat-stream-panel', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.5 }, 1.7)

        // Scene 3 -> Scene 4: Intelligence pipeline
        .to('.scene-3-copy', { opacity: 0, y: -30, duration: 0.4 }, 2.4)
        .to('.threat-stream-panel', { opacity: 0, x: 40, duration: 0.4 }, 2.4)
        .to('.city-camera-group', { scale: 1.0, x: 0, y: 0, opacity: 0.22, duration: 0.8 }, 2.5)
        .fromTo('.scene-4-copy', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5 }, 2.7)
        .fromTo('.pipeline-node', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.5 }, 2.8)
        .to('.city-photo-sky', { x: -12, y: -4, duration: 3.8 }, 0)
        .to('.city-photo-buildings', { x: -26, y: -10, duration: 3.8 }, 0)
        .to('.city-photo-foreground', { x: -42, y: -18, scale: 1.06, transformOrigin: '50% 50%', duration: 3.8 }, 0);
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story-scenes"
      ref={containerRef}
      className="relative h-[420vh] w-full bg-[#07090d]"
      aria-label="Smart City Cybersecurity Story"
    >
      {/* Pinned Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-blueprint-grid">
        {/* Subtle atmospheric radial lighting */}
        <div
          className="pointer-events-none absolute inset-0 transition-colors duration-1000"
          style={{
            background:
              activeScene === 3
                ? 'radial-gradient(circle at 35% 60%, rgba(239, 68, 68, 0.12), transparent 55%)'
                : 'radial-gradient(circle at 50% 45%, rgba(45, 212, 191, 0.08), transparent 60%)',
          }}
        />

        {/* Illustrated Architectural Smart City SVG */}
        <svg
          ref={svgRef}
          viewBox="0 0 1000 600"
          className="h-full w-full object-cover"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#07090d" />
              <stop offset="100%" stopColor="#0d131c" />
            </linearGradient>
            <linearGradient id="towerGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="threatGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <linearGradient id="citySkyMaskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" />
              <stop offset="34%" stopColor="white" />
              <stop offset="50%" stopColor="black" />
              <stop offset="100%" stopColor="black" />
            </linearGradient>
            <linearGradient id="cityBuildingsMaskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="black" />
              <stop offset="30%" stopColor="black" />
              <stop offset="43%" stopColor="white" />
              <stop offset="63%" stopColor="white" />
              <stop offset="78%" stopColor="black" />
              <stop offset="100%" stopColor="black" />
            </linearGradient>
            <linearGradient id="cityForegroundMaskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="black" />
              <stop offset="52%" stopColor="black" />
              <stop offset="68%" stopColor="white" />
              <stop offset="100%" stopColor="white" />
            </linearGradient>
            <mask id="citySkyMask">
              <rect width="1000" height="600" fill="url(#citySkyMaskGradient)" />
            </mask>
            <mask id="cityBuildingsMask">
              <rect width="1000" height="600" fill="url(#cityBuildingsMaskGradient)" />
            </mask>
            <mask id="cityForegroundMask">
              <rect width="1000" height="600" fill="url(#cityForegroundMaskGradient)" />
            </mask>
          </defs>

          <rect width="1000" height="600" fill="url(#skyGrad)" />

          <g className="city-camera-group">
            {/* Background Skyline Silhouette */}
            <g className="city-buildings-bg opacity-70">
              <path
                d="M0 440 L60 440 L60 320 L110 320 L110 380 L160 380 L160 250 L220 250 L220 360 L290 360 L290 210 L350 210 L350 340 L430 340 L430 180 L495 180 L495 310 L570 310 L570 220 L640 220 L640 350 L710 350 L710 260 L780 260 L780 390 L860 390 L860 290 L930 290 L930 430 L1000 430 L1000 600 L0 600 Z"
                fill="#0b1018"
                stroke="#1e293b"
                strokeWidth="1"
              />
            </g>

            {/* Mid-ground Architectural Structures */}
            <g className="city-buildings-mid">
              {/* 5G Comms Spire */}
              <line x1="520" y1="165" x2="520" y2="310" stroke="#334155" strokeWidth="3" />
              <circle cx="520" cy="165" r="5" fill="#2dd4bf" className="animate-pulse-slow" />
              <circle cx="520" cy="165" r="18" fill="none" stroke="#2dd4bf" strokeOpacity="0.25" strokeWidth="1" />

              {/* Civic Data Centre */}
              <rect x="455" y="295" width="90" height="75" rx="2" fill="url(#towerGrad)" stroke="#334155" strokeWidth="1.5" />
              <line x1="468" y1="315" x2="532" y2="315" stroke="#2dd4bf" strokeOpacity="0.4" strokeWidth="2" />
              <line x1="468" y1="330" x2="532" y2="330" stroke="#2dd4bf" strokeOpacity="0.25" strokeWidth="2" />

              {/* NorthGrid Substation */}
              <polygon points="695,250 765,250 775,295 685,295" fill="#131c2a" stroke="#334155" strokeWidth="1.5" />
              <line x1="710" y1="215" x2="710" y2="250" stroke="#475569" strokeWidth="2" />
              <line x1="750" y1="215" x2="750" y2="250" stroke="#475569" strokeWidth="2" />

              {/* Traffic Management Core */}
              <rect x="305" y="280" width="70" height="65" fill="url(#towerGrad)" stroke="#334155" strokeWidth="1.5" />

              {/* East Reservoir Water Tank */}
              <rect x="755" y="385" width="70" height="50" rx="6" fill="#111a26" stroke="#334155" strokeWidth="1.5" />
            </g>

            {/* Foreground Arterial Roads & Moving Traffic Pulses */}
            <g className="city-roads opacity-80">
              <path d="M 0 470 Q 320 420 545 470 T 1000 450" fill="none" stroke="#1e293b" strokeWidth="14" />
              <path
                d="M 0 470 Q 320 420 545 470 T 1000 450"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="1.5"
                strokeDasharray="10 24"
                strokeOpacity="0.45"
              >
                <animate attributeName="stroke-dashoffset" from="0" to="-68" dur="3s" repeatCount="indefinite" />
              </path>
            </g>

            <image
              href="/city-background.png"
              x="0"
              y="0"
              width="1000"
              height="600"
              preserveAspectRatio="xMidYMid slice"
            />
            <image
              className="city-photo-sky"
              href="/city-background.png"
              x="0"
              y="0"
              width="1000"
              height="600"
              preserveAspectRatio="xMidYMid slice"
              mask="url(#citySkyMask)"
            />
            <image
              className="city-photo-buildings"
              href="/city-background.png"
              x="0"
              y="0"
              width="1000"
              height="600"
              preserveAspectRatio="xMidYMid slice"
              mask="url(#cityBuildingsMask)"
            />
            <image
              className="city-photo-foreground"
              href="/city-background.png"
              x="0"
              y="0"
              width="1000"
              height="600"
              preserveAspectRatio="xMidYMid slice"
              mask="url(#cityForegroundMask)"
            />

            {/* Scene 2: Invisible Network Conduits */}
            <g className="network-layer opacity-0">
              {[
                ['205,430', '340,310'],
                ['340,310', '500,330'],
                ['500,330', '730,230'],
                ['730,230', '790,410'],
                ['520,165', '500,330'],
                ['520,165', '205,430'],
                ['340,310', '545,470'],
                ['500,330', '790,410'],
              ].map(([p1, p2], idx) => (
                <g key={idx}>
                  <line
                    x1={p1.split(',')[0]}
                    y1={p1.split(',')[1]}
                    x2={p2.split(',')[0]}
                    y2={p2.split(',')[1]}
                    stroke="#2dd4bf"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                    strokeDasharray="4 6"
                  />
                  <circle r="3" fill="#2dd4bf">
                    <animateMotion
                      dur={`${2.4 + (idx % 3) * 0.6}s`}
                      repeatCount="indefinite"
                      path={`M ${p1.replace(',', ' ')} L ${p2.replace(',', ' ')}`}
                    />
                  </circle>
                </g>
              ))}
            </g>

            {/* Scene 3: Suspicious Threat Route */}
            <g className="threat-layer opacity-0">
              <line
                x1="205"
                y1="430"
                x2="340"
                y2="310"
                stroke="url(#threatGrad)"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle r="5" fill="#ef4444">
                <animateMotion dur="1.4s" repeatCount="indefinite" path="M 205 430 L 340 310" />
              </circle>
              <circle cx="205" cy="430" r="24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeOpacity="0.7">
                <animate attributeName="r" values="12;32;12" dur="2s" repeatCount="indefinite" />
                <animate attributeName="stroke-opacity" values="0.8;0.1;0.8" dur="2s" repeatCount="indefinite" />
              </circle>
            </g>

            {/* Interactive Infrastructure Hotspots */}
            {CITY_NODES.map((node) => {
              const color =
                node.status === 'compromised'
                  ? '#ef4444'
                  : node.status === 'warning'
                  ? '#f59e0b'
                  : '#2dd4bf';
              return (
                <g
                  key={node.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedNode(node)}
                  onMouseEnter={() => setSelectedNode(node)}
                >
                  <circle cx={node.x} cy={node.y} r="14" fill={color} fillOpacity="0.12" />
                  <circle cx={node.x} cy={node.y} r="5" fill={color} stroke="#07090d" strokeWidth="1.5" />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Editorial Typography Overlays */}
        <div
          className="pointer-events-none absolute inset-0 mx-auto flex max-w-7xl flex-col justify-between px-6 py-24 md:px-12"
          style={{ textShadow: '0 1px 5px rgba(0, 0, 0, 0.9)' }}
        >
          {/* Top Bar: Scene Indicator */}
          <div className="flex items-center justify-between">
            <div className="font-mono-tech text-xs tracking-widest text-[#8a94a6] uppercase">
              Scene 0{activeScene} / 04 —{' '}
              <span className="text-[#f0f2f5]">
                {activeScene === 1 && 'The City'}
                {activeScene === 2 && 'The Invisible Network'}
                {activeScene === 3 && 'The Threat'}
                {activeScene === 4 && 'AI Intelligence'}
              </span>
            </div>
            <div className="rounded-full border border-white/10 bg-[#0d1117]/80 px-3 py-1 font-mono-tech text-[11px] text-[#2dd4bf] backdrop-blur-sm">
              DEMO DATA • SYNTHETIC TELEMETRY
            </div>
          </div>

          {/* Center/Left Editorial Copy */}
          <div className="relative isolate my-auto max-w-2xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10"
              style={{
                background:
                  'radial-gradient(ellipse at 28% 50%, rgba(7, 9, 13, 0.88) 0%, rgba(7, 9, 13, 0.68) 44%, rgba(7, 9, 13, 0) 80%)',
              }}
            />
            {/* Scene 1 */}
            <div className="scene-1-copy">
              <h1 className="font-editorial text-5xl leading-[0.95] font-semibold tracking-tight text-[#f0f2f5] md:text-7xl">
                THE CITY IS
                <br />
                <span className="font-serif-display italic font-normal text-[#2dd4bf]">CONNECTED.</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#8a94a6] md:text-lg">
                Every road, utility and connected device creates a new digital dependency.
              </p>
              <p className="mt-8 font-mono-tech text-xs tracking-wider text-[#8a94a6]/70 uppercase">
                ↓ Scroll to enter the infrastructure
              </p>
            </div>

            {/* Scene 2 */}
            <div className="scene-2-copy absolute inset-0 opacity-0">
              <h2 className="font-editorial text-5xl leading-[0.95] font-semibold tracking-tight text-[#f0f2f5] md:text-7xl">
                EVERYTHING IS
                <br />
                <span className="font-serif-display italic font-normal text-[#38bdf8]">CONNECTED.</span>
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#8a94a6] md:text-lg">
                Traffic management, power substations, water reservoirs, and 5G relays exchange
                thousands of telemetry packets every second.
              </p>
            </div>

            {/* Scene 3 */}
            <div className="scene-3-copy absolute inset-0 opacity-0">
              <div className="mb-3 inline-flex items-center gap-2 font-mono-tech text-xs tracking-widest text-[#f59e0b] uppercase">
                <AlertTriangle className="h-3.5 w-3.5" /> Anomaly Detected in Sector 4
              </div>
              <h2 className="font-editorial text-5xl leading-[0.95] font-semibold tracking-tight text-[#f0f2f5] md:text-7xl">
                BUT NOT EVERYTHING
                <br />
                IS <span className="font-serif-display italic font-normal text-[#ef4444]">SAFE.</span>
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#8a94a6] md:text-lg">
                A suspicious privileged login on the Traffic Core is followed by anomalous
                outbound beaconing from Roadside IoT Gateway #04.
              </p>
            </div>

            {/* Scene 4 */}
            <div className="scene-4-copy absolute inset-0 opacity-0">
              <h2 className="font-editorial text-4xl leading-[0.95] font-semibold tracking-tight text-[#f0f2f5] md:text-6xl">
                DETECT. UNDERSTAND.
                <br />
                <span className="font-serif-display italic font-normal text-[#2dd4bf]">RESPOND.</span>
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-5">
                {PIPELINE_STEPS.map((step) => (
                  <div
                    key={step.num}
                    className="pipeline-node border-l border-white/15 pl-3"
                  >
                    <div className="font-mono-tech text-[11px] text-[#2dd4bf]">{step.num}</div>
                    <div className="font-editorial mt-1 text-sm font-medium text-[#f0f2f5]">
                      {step.title}
                    </div>
                    <div className="mt-1 text-xs leading-snug text-[#8a94a6]">{step.desc}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={onExplore}
                className="pointer-events-auto mt-7 inline-flex items-center gap-3 border-2 border-[#2dd4bf] bg-[#2dd4bf] px-7 py-3 font-mono-tech text-sm font-bold tracking-[0.2em] text-[#07090d] shadow-[0_0_24px_rgba(45,212,191,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5eead4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2dd4bf]"
              >
                EXPLORE <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom Interactive Node Inspector / Threat Stream */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            {selectedNode ? (
              <div className="pointer-events-auto max-w-sm border-l-2 border-[#2dd4bf] bg-[#0d1117]/90 px-4 py-3 backdrop-blur-md">
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono-tech text-[11px] text-[#8a94a6] uppercase">
                    {selectedNode.sector}
                  </span>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="font-mono-tech text-[11px] text-[#8a94a6] hover:text-white"
                  >
                    [CLOSE]
                  </button>
                </div>
                <div className="font-editorial mt-1 text-base font-medium text-[#f0f2f5]">
                  {selectedNode.label}
                </div>
                <div className="font-mono-tech mt-1 text-xs text-[#2dd4bf]">
                  {selectedNode.detail}
                </div>
              </div>
            ) : (
              <div className="font-mono-tech text-xs text-[#8a94a6]">
                Tip: Hover or click any infrastructure node in the city to inspect telemetry.
              </div>
            )}

            {/* Scene 3 Threat Stream Panel */}
            <div className="threat-stream-panel pointer-events-auto w-full max-w-sm border border-[#ef4444]/30 bg-[#0d1117]/95 p-4 opacity-0 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="flex items-center gap-2 font-mono-tech text-xs text-[#ef4444]">
                  <ShieldAlert className="h-3.5 w-3.5" /> CORRELATED THREAT STREAM
                </span>
                <span className="font-mono-tech text-[11px] text-[#8a94a6]">RISK 87/100</span>
              </div>
              <div className="mt-3 space-y-2 font-mono-tech text-xs">
                <div className="flex justify-between text-[#f0f2f5]">
                  <span>EVT-1041 • Traffic Core</span>
                  <span className="text-[#f59e0b]">14 Failed Logins</span>
                </div>
                <div className="flex justify-between text-[#f0f2f5]">
                  <span>EVT-1042 • IoT Gateway #04</span>
                  <span className="text-[#ef4444]">Port 4444 Beacon</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
