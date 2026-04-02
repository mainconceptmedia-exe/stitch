import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';
import { SHOT_ATLAS } from '../data/AtlasManifest';

export const PreviewMode: React.FC = () => {
  const { activeSceneId, scenes, setMode, settings } = useStore();
  const scene = scenes.find(s => s.id === activeSceneId);
  const timeline = scene?.timeline || [];

  // ── Playback state ──────────────────────────────────────────────────────────
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0–100 within current shot

  // ── Theater Mode state ──────────────────────────────────────────────────────
  const [theaterMode, setTheaterMode] = useState(false);
  const [shotLabelVisible, setShotLabelVisible] = useState(false);
  const shotLabelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastUpdateRef = useRef<number>(0);
  const currentDurationRef = useRef<number>(settings.previewDuration ?? 2);

  const currentShot = timeline[currentIndex];
  const currentAtlasEntry = currentShot
    ? SHOT_ATLAS.find(a => a.id === currentShot.atlasId)
    : null;

  // ── Sync previewDuration from settings ────────────────────────────────────
  // In preview mode we respect the per-shot duration stored on the timeline,
  // but that per-shot value is clamped/replaced by the global previewDuration
  // so the slider in Settings is the master control.
  useEffect(() => {
    currentDurationRef.current = settings.previewDuration ?? 2;
  }, [settings.previewDuration]);

  // ── RAF playback loop ──────────────────────────────────────────────────────
  useEffect(() => {
    if (isPlaying && timeline.length > 0) {
      lastUpdateRef.current = performance.now();

      const update = (time: number) => {
        const delta = (time - lastUpdateRef.current) / 1000;
        lastUpdateRef.current = time;

        setProgress(prev => {
          const newProgress = prev + (delta / currentDurationRef.current) * 100;
          if (newProgress >= 100) {
            setCurrentIndex(prevIdx => {
              const next = prevIdx + 1 >= timeline.length ? 0 : prevIdx + 1;
              // Flash shot label in theater mode on each cut
              if (theaterMode) {
                setShotLabelVisible(true);
                if (shotLabelTimerRef.current) clearTimeout(shotLabelTimerRef.current);
                shotLabelTimerRef.current = setTimeout(() => setShotLabelVisible(false), 1000);
              }
              return next;
            });
            return 0;
          }
          return newProgress;
        });

        timerRef.current = requestAnimationFrame(update);
      };

      timerRef.current = requestAnimationFrame(update);
    } else {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    }

    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, [isPlaying, timeline.length, theaterMode]);

  // ── Keyboard: Escape exits Theater Mode ───────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && theaterMode) setTheaterMode(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [theaterMode]);

  // Flash label when theater mode first activates
  useEffect(() => {
    if (theaterMode && currentAtlasEntry) {
      setShotLabelVisible(true);
      if (shotLabelTimerRef.current) clearTimeout(shotLabelTimerRef.current);
      shotLabelTimerRef.current = setTimeout(() => setShotLabelVisible(false), 1000);
    }
  }, [theaterMode]);

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => () => {
    if (shotLabelTimerRef.current) clearTimeout(shotLabelTimerRef.current);
  }, []);

  const togglePlay = useCallback(() => {
    if (timeline.length === 0) return;
    setIsPlaying(p => !p);
  }, [timeline.length]);

  const handleRestart = useCallback(() => {
    setCurrentIndex(0);
    setProgress(0);
    setIsPlaying(true);
  }, []);

  const enterTheater = useCallback(() => {
    setTheaterMode(true);
    // Auto-play when entering screening room
    if (!isPlaying) setIsPlaying(true);
  }, [isPlaying]);

  // ── Empty state ────────────────────────────────────────────────────────────
  if (timeline.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-black/95 text-slate-500 font-outfit">
        <Play size={80} strokeWidth={1} className="mb-6 opacity-20" />
        <h2 className="text-2xl tracking-[0.5em] uppercase font-black text-slate-400">Preview Mode</h2>
        <p className="tracking-widest mt-4 text-xs font-bold uppercase w-[300px] text-center opacity-50">
          The sequence timeline is empty. Add shots to the active scene to begin playback.
        </p>
      </div>
    );
  }

  // ── Timeline math ──────────────────────────────────────────────────────────
  const clipDuration = settings.previewDuration ?? 2;
  const totalDuration = timeline.length * clipDuration;
  const elapsedBeforeCurrent = currentIndex * clipDuration;
  const currentElapsed = (progress / 100) * clipDuration;
  const totalElapsed = elapsedBeforeCurrent + currentElapsed;
  const overallProgress = (totalElapsed / totalDuration) * 100;

  // ── Image style (motion blur force-on in theater) ─────────────────────────
  const imgStyle: React.CSSProperties = {
    backgroundImage: `url(${currentAtlasEntry?.sketch_image || currentAtlasEntry?.thumbnail})`,
    // Subtle blur and chromatic aberration-like contrast to simulate film shutter
    filter: theaterMode
      ? `blur(0.4px) contrast(1.1) brightness(0.9) saturate(1.1)`
      : 'none',
    transition: 'filter 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: theaterMode ? 'scale(1.01)' : 'scale(1)',
  };

  // ── Theater Mode (full viewport) ──────────────────────────────────────────
  if (theaterMode) {
    return (
      <div
        className="fixed inset-0 z-[9999] bg-black flex items-center justify-center"
        style={{ cursor: 'none' }}
        onMouseMove={() => {}} // could show cursor on move; kept minimal
      >
        {/* Full-bleed image */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={imgStyle}
        />

        {/* Subtle vignette */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.7) 100%)' }}
        />

        {/* Motion blur scanlines effect (theater mode) */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{ backgroundImage: 'repeating-linear-gradient(0deg, #000 0px, #000 1px, transparent 1px, transparent 3px)' }}
        />

        {/* Shot counter — top center */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/20">
            {currentIndex + 1} / {timeline.length}
          </span>
        </div>

        {/* Progress bar — top */}
        <div className="absolute top-0 left-0 w-full h-0.5 bg-white/5 z-10">
          <div
            className="h-full transition-all duration-100 ease-linear"
            style={{ width: `${overallProgress}%`, background: '#22d3ee', boxShadow: '0 0 8px #22d3ee' }}
          />
        </div>

        {/* ── Cinematic Shot-Name OSD (bottom-left, fades after 1s) ── */}
        <AnimatePresence>
          {shotLabelVisible && currentAtlasEntry && (
            <motion.div
              key={currentAtlasEntry.id + currentIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.25 }}
              className="absolute bottom-16 left-10 z-20"
            >
              <span
                className="text-2xl font-black uppercase tracking-tight"
                style={{
                  color: '#22d3ee',
                  textShadow: '0 0 20px rgba(34,211,238,0.8), 0 0 60px rgba(34,211,238,0.3)',
                  letterSpacing: '-0.02em',
                }}
              >
                {currentAtlasEntry.label}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exit button — top right (visible on hover via opacity) */}
        <button
          onClick={() => setTheaterMode(false)}
          className="absolute top-5 right-5 z-30 w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/30 hover:text-white hover:bg-white/15 transition-all"
          title="Exit Theater Mode (Esc)"
          style={{ cursor: 'default' }}
        >
          <Minimize2 size={16} />
        </button>

        {/* Play/Pause overlay — click anywhere on the frame */}
        <button
          className="absolute inset-0 z-10"
          style={{ cursor: 'default', background: 'transparent' }}
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        />

        {/* Paused badge */}
        <AnimatePresence>
          {!isPlaying && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute z-30 flex flex-col items-center gap-3 pointer-events-none"
            >
              <div className="w-20 h-20 rounded-full border-2 flex items-center justify-center"
                style={{ borderColor: '#22d3ee', boxShadow: '0 0 30px rgba(34,211,238,0.4)' }}>
                <Play size={32} fill="#22d3ee" color="#22d3ee" style={{ marginLeft: 4 }} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">
                Click to Resume
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // ── Normal Preview Mode ────────────────────────────────────────────────────
  return (
    <div className="flex-1 flex flex-col bg-black overflow-hidden font-outfit absolute inset-0 z-[100]">

      {/* ── Top Bar ── */}
      <div className="h-16 px-8 flex items-center justify-between border-b border-white/10 shrink-0 bg-black/50 backdrop-blur-md z-10 text-white">
        <div className="flex items-center gap-4">
          <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_cyan] animate-pulse" />
          <h2 className="text-sm font-black uppercase tracking-[0.3em]">
            {scene?.name} <span className="text-cyan-500 ml-2">Animatic</span>
          </h2>
          {/* Live duration badge */}
          <span className="text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 tabular-nums">
            {clipDuration.toFixed(1)}s / clip
          </span>
        </div>
        <div className="flex items-center gap-3">
          {/* Theater Mode toggle */}
          <button
            onClick={enterTheater}
            title="Enter Theater Mode"
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-cyan-400 transition-colors border border-white/10 hover:border-cyan-500/30 hover:bg-cyan-500/5 px-4 py-2 rounded-full"
          >
            <Maximize2 size={13} />
            Theater
          </button>
          <button
            onClick={() => setMode('storyboard')}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors border border-white/10 hover:bg-white/5 px-4 py-2 rounded-full"
          >
            Exit Preview <X size={14} />
          </button>
        </div>
      </div>

      {/* ── Main Canvas ── */}
      <div className="flex-1 relative flex flex-col items-center justify-center p-8 bg-black/95">
        {currentAtlasEntry ? (
          <div className="relative w-full max-w-5xl aspect-video rounded-lg overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] bg-slate-900">
            <div
              className="absolute inset-0 bg-cover bg-center transition-all duration-300 transform scale-[1.02]"
              style={{ backgroundImage: `url(${currentAtlasEntry.sketch_image || currentAtlasEntry.thumbnail})` }}
            />

            {/* OSD top-left */}
            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/10 flex items-center gap-3 shadow-lg">
              <span className="text-[10px] font-black text-white/50 uppercase tracking-widest">
                Shot {currentIndex + 1}/{timeline.length}
              </span>
              <span className="text-[12px] font-black text-cyan-400 uppercase tracking-wider">
                {currentAtlasEntry.shot_code}
              </span>
            </div>

            {/* OSD top-right: timer */}
            <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded border border-white/10 shadow-lg flex flex-col items-end">
              <span className="text-[12px] font-black text-purple-400 uppercase tracking-wider tabular-nums">
                {((clipDuration * progress) / 100).toFixed(1)}s / {clipDuration.toFixed(1)}s
              </span>
            </div>

            {/* Bottom label */}
            <div className="absolute bottom-4 inset-x-4 flex justify-between items-end">
              <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded border border-white/10 shadow-lg max-w-[60%]">
                <h3 className="text-lg font-black text-white uppercase tracking-tighter mix-blend-screen drop-shadow-md">
                  {currentAtlasEntry.label}
                </h3>
                <p className="text-[10px] font-bold text-white/70 uppercase tracking-wider mt-1 truncate">
                  {currentAtlasEntry.description}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-5xl aspect-video bg-slate-900 flex items-center justify-center rounded-lg border border-white/10">
            <span className="text-white/20 font-black uppercase tracking-widest text-sm">Loading Shot...</span>
          </div>
        )}
      </div>

      {/* ── Transport Controls ── */}
      <div className="h-24 shrink-0 bg-slate-950 border-t border-white/10 px-8 flex items-center justify-between relative z-10">

        {/* Progress bar */}
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
          <div
            className="h-full bg-cyan-500 shadow-[0_0_10px_cyan] transition-all duration-100 ease-linear"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        {/* Elapsed time */}
        <div className="flex-1 text-[10px] font-black text-slate-500 tracking-[0.2em] uppercase">
          {totalElapsed.toFixed(1)}s <span className="mx-2 text-slate-700">/</span> {totalDuration.toFixed(1)}s
        </div>

        {/* Controls */}
        <div className="flex items-center gap-6">
          <button
            onClick={handleRestart}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <RotateCcw size={18} />
          </button>

          <button
            onClick={togglePlay}
            className="w-14 h-14 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)]"
          >
            {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
          </button>

          <button
            onClick={enterTheater}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
            title="Theater Mode"
          >
            <Maximize2 size={18} />
          </button>
        </div>

        {/* Duration display */}
        <div className="flex-1 flex justify-end">
          <div className="flex flex-col items-end gap-1">
            <span className="text-[10px] font-black uppercase text-slate-600 tracking-widest">Clip Duration</span>
            <span className="text-[12px] font-bold text-white tracking-widest pl-2 border-l-2 border-cyan-500 tabular-nums">
              {clipDuration.toFixed(1)}s
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};
