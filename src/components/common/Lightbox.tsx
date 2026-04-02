import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, ChevronLeft, ChevronRight, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { SHOT_ATLAS } from '../../data/AtlasManifest';

// ─── Types ────────────────────────────────────────────────────────────────────

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  image: string;
  id: string;
  label: string;
  description: string;
  mode: 'brainstorm' | 'storyboard';
  /** The timeline instanceId — used for director's notes key + navigation */
  instanceId?: string;
  isLocked?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const Lightbox: React.FC<LightboxProps> = ({
  isOpen,
  onClose,
  image,
  id,
  label,
  description,
  mode,
  instanceId,
  isLocked = false,
}) => {
  const {
    scenes,
    activeSceneId,
    directorNotes,
    updateDirectorNotes,
    settings,
  } = useStore();

  const activeScene = scenes.find((s) => s.id === activeSceneId);
  const timeline = activeScene?.timeline ?? [];

  // ── Navigation state ──
  // currentIdx tracks position in timeline when navigating; starts at the
  // index of the triggering instanceId, falls back to 0.
  const getInitialIdx = useCallback(() => {
    if (!instanceId || timeline.length === 0) return 0;
    const idx = timeline.findIndex((t) => t.shotId === instanceId);
    return idx >= 0 ? idx : 0;
  }, [instanceId, timeline]);

  const [currentIdx, setCurrentIdx] = useState<number>(getInitialIdx);

  // Sync index whenever the lightbox opens fresh from a different card
  useEffect(() => {
    if (isOpen) setCurrentIdx(getInitialIdx());
  }, [isOpen, getInitialIdx]);

  // Resolve displayed shot from timeline navigation (if in sequence mode)
  // or fall back to the static props (brainstorm / atlas grid item)
  const isSequenceMode = mode === 'storyboard' && timeline.length > 0;
  const currentTimelineShot = isSequenceMode ? timeline[currentIdx] : null;

  // Resolve atlas entry for the current timeline shot
  const currentAtlasEntry = currentTimelineShot
    ? SHOT_ATLAS.find((a) => a.id === currentTimelineShot.atlasId)
    : null;

  const displayImage =
    currentAtlasEntry?.sketch_image || currentAtlasEntry?.thumbnail || image;
  const displayLabel = currentAtlasEntry?.label ?? label;
  const displayId = currentAtlasEntry?.id ?? id;
  const displayDescription = currentAtlasEntry?.description ?? description;

  // Director's notes — keyed by timeline shotId (instance)
  const notesKey = currentTimelineShot?.shotId ?? instanceId ?? id;
  const currentNotes = directorNotes[notesKey] ?? '';

  // ── Navigation handlers ──
  const goPrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrentIdx((i) => (i > 0 ? i - 1 : timeline.length - 1));
    },
    [timeline.length],
  );

  const goNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrentIdx((i) => (i < timeline.length - 1 ? i + 1 : 0));
    },
    [timeline.length],
  );

  // ── Keyboard handling ──
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && isSequenceMode)
        setCurrentIdx((i) => (i > 0 ? i - 1 : timeline.length - 1));
      if (e.key === 'ArrowRight' && isSequenceMode)
        setCurrentIdx((i) => (i < timeline.length - 1 ? i + 1 : 0));
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [isOpen, isSequenceMode, onClose, timeline.length]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[9999] bg-black/98 flex items-center justify-center font-outfit"
          onClick={onClose}
        >
          {/* ── Close ── */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-[10001] w-12 h-12 rounded-full bg-white/5 border border-white/10 text-white/50 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center"
          >
            <X size={22} />
          </button>

          {/* ── Sequence counter chip ── */}
          {isSequenceMode && timeline.length > 1 && (
            <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[10001] flex items-center gap-2 px-4 py-1.5 bg-black/70 border border-white/10 rounded-full backdrop-blur-xl">
              <Film size={12} className="text-cyan-400" />
              <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.3em]">
                {currentIdx + 1} / {timeline.length}
              </span>
            </div>
          )}

          {/* ── Main card ── */}
          <motion.div
            key={`lightbox-card-${currentIdx}`}
            initial={{ scale: 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative w-[90vw] max-w-[90vw] flex flex-col rounded-[28px] overflow-hidden border border-white/10 shadow-[0_0_120px_rgba(0,242,255,0.08)]"
            style={{ height: '90vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* ── Image panel (75%) ── */}
            <div className="flex-1 min-h-0 bg-black relative overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.img
                  key={displayImage}
                  src={displayImage}
                  alt={displayLabel}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
              {/* Subtle vignette */}
              <div className="absolute inset-0 shadow-[inset_0_0_120px_rgba(0,0,0,0.5)] pointer-events-none" />
            </div>

            {/* ── HUD Bar (25%) ── */}
            <div
              className="shrink-0 bg-black/80 backdrop-blur-xl border-t border-white/10 flex items-stretch"
              style={{ height: '25%' }}
            >
              {/* LEFT — ID / Timing / Beat */}
              <div className="w-[28%] flex flex-col justify-center gap-1.5 px-8 border-r border-white/10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-600/20 border border-cyan-500/30 rounded-full w-fit">
                  <span className="text-[10px] font-black text-cyan-400 uppercase tracking-[0.3em]">
                    ID: {displayId}
                  </span>
                </div>
                {currentTimelineShot && (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">
                        TIMING
                      </span>
                      <span className="text-sm font-black text-white">
                        {currentTimelineShot.duration}s
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">
                        BEAT
                      </span>
                      <span className="text-sm font-black text-purple-300">
                        #{currentIdx + 1}
                      </span>
                    </div>
                  </>
                )}
                <div className="mt-1">
                  <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">
                    {settings.directorName}
                  </span>
                </div>
              </div>

              {/* CENTER — Common Name */}
              <div className="flex-1 flex flex-col items-center justify-center px-6 gap-2">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={displayLabel}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="text-center"
                  >
                    <h2 className="text-2xl xl:text-3xl font-black text-white uppercase tracking-tighter italic leading-tight drop-shadow-2xl">
                      {displayLabel}
                    </h2>
                    <p className="mt-2 text-xs font-bold text-white/40 uppercase tracking-widest max-w-sm leading-relaxed">
                      {displayDescription}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* RIGHT — Director's Notes */}
              <div className="w-[30%] flex flex-col justify-center px-8 border-l border-white/10 gap-2">
                <label className="text-[9px] font-black text-cyan-500/80 uppercase tracking-[0.4em]">
                  Director&apos;s Notes
                </label>
                <textarea
                  rows={4}
                  value={currentNotes}
                  onChange={(e) => updateDirectorNotes(notesKey, e.target.value)}
                  disabled={isLocked}
                  placeholder={
                    isLocked
                      ? 'Scene is locked...'
                      : 'Shot instructions, story beats, direction...'
                  }
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm font-bold text-slate-100 outline-none focus:border-cyan-500/40 focus:ring-1 focus:ring-cyan-500/10 transition-all resize-none placeholder:text-slate-700 tracking-tight leading-relaxed shadow-inner disabled:opacity-40 custom-scrollbar"
                />
              </div>
            </div>
          </motion.div>

          {/* ── Navigation Arrows (outside card, full height) ── */}
          {isSequenceMode && timeline.length > 1 && (
            <>
              <button
                onClick={goPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-[10001] w-14 h-14 rounded-full bg-black/60 border border-white/10 text-white/60 hover:text-white hover:bg-white/15 hover:border-white/20 transition-all flex items-center justify-center backdrop-blur-xl shadow-2xl active:scale-95"
                aria-label="Previous shot"
              >
                <ChevronLeft size={28} strokeWidth={2.5} />
              </button>
              <button
                onClick={goNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-[10001] w-14 h-14 rounded-full bg-black/60 border border-white/10 text-white/60 hover:text-white hover:bg-white/15 hover:border-white/20 transition-all flex items-center justify-center backdrop-blur-xl shadow-2xl active:scale-95"
                aria-label="Next shot"
              >
                <ChevronRight size={28} strokeWidth={2.5} />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};
