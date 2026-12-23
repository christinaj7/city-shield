import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { CityScrollExperience } from './components/CityScrollExperience';
import { DigitalTwinSection } from './components/DigitalTwinSection';
import { CommandCentreSection } from './components/CommandCentreSection';
import {
  fetchAssets,
  fetchCorrelations,
  fetchEvents,
  resetDemoData,
  simulateThreat,
  triggerMlScan,
} from './api/client';
import type { CityAsset, SecurityEvent, ThreatCorrelation } from './types/cityshield';

export function App() {
  const [activePage, setActivePage] = useState<'story' | 'dashboard'>('story');
  const [showIntro, setShowIntro] = useState(true);
  const [needsPlayClick, setNeedsPlayClick] = useState(false);
  const [introError, setIntroError] = useState(false);
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const [assets, setAssets] = useState<CityAsset[]>([]);
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [correlations, setCorrelations] = useState<ThreatCorrelation[]>([]);
  const [isBusy, setIsBusy] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [a, e, c] = await Promise.all([
        fetchAssets(),
        fetchEvents(),
        fetchCorrelations(),
      ]);
      setAssets(a);
      setEvents(e);
      setCorrelations(c);
    } catch (err) {
      console.error('Failed to load CityShield backend data:', err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!showIntro || !introVideoRef.current) return;

    introVideoRef.current.play().then(
      () => setNeedsPlayClick(false),
      () => setNeedsPlayClick(true),
    );
  }, [showIntro]);

  useEffect(() => {
    if (!showIntro) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showIntro]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activePage]);

  const playIntro = () => {
    const video = introVideoRef.current;
    if (!video) return;

    video.play().then(
      () => {
        setNeedsPlayClick(false);
        setIntroError(false);
      },
      () => setIntroError(true),
    );
  };

  const handleRunScan = async () => {
    setIsBusy(true);
    try {
      await triggerMlScan();
      await loadAll();
    } finally {
      setIsBusy(false);
    }
  };

  const handleSimulateThreat = async () => {
    setIsBusy(true);
    try {
      await simulateThreat();
      await loadAll();
    } finally {
      setIsBusy(false);
    }
  };

  const handleReset = async () => {
    setIsBusy(true);
    try {
      await resetDemoData();
      await loadAll();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090d] text-[#f0f2f5]">
      {showIntro && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black">
          <video
            ref={introVideoRef}
            className="absolute inset-0 h-full w-full object-cover"
            src="/city-intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onPlaying={() => {
              setNeedsPlayClick(false);
              setIntroError(false);
            }}
            onEnded={() => setShowIntro(false)}
            onError={() => setIntroError(true)}
          />
          <div className="pointer-events-none absolute inset-0 bg-black/20" />
          <div className="relative z-10 mb-8 flex flex-col items-center gap-3">
            {introError && (
              <p className="rounded bg-black/70 px-3 py-2 text-sm text-white">
                The intro video could not be played.
              </p>
            )}
            {needsPlayClick && !introError && (
              <button
                onClick={playIntro}
                className="rounded border border-white/60 bg-black/60 px-5 py-2 text-sm text-white"
              >
                Play intro
              </button>
            )}
            {introError && (
              <button
                onClick={playIntro}
                className="rounded border border-white/60 bg-black/60 px-5 py-2 text-sm text-white"
              >
                Retry video
              </button>
            )}
            <button
              onClick={() => setShowIntro(false)}
              className="rounded border border-white/60 bg-black/60 px-5 py-2 text-sm text-white"
            >
              Skip intro
            </button>
          </div>
        </div>
      )}
      <Navbar page={activePage} onReturnToStory={() => setActivePage('story')} />
      <main>
        {activePage === 'story' ? (
          <CityScrollExperience onExplore={() => setActivePage('dashboard')} />
        ) : (
          <>
            <DigitalTwinSection assets={assets} />
            <CommandCentreSection
              events={events}
              correlations={correlations}
              onRunScan={handleRunScan}
              onSimulateThreat={handleSimulateThreat}
              onReset={handleReset}
              isBusy={isBusy}
            />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
