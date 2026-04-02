import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GalleryItem, useStore } from '../store/useStore';

interface PresentationEngineProps {
  shots: GalleryItem[];
  onExit: () => void;
}

export const PresentationEngine: React.FC<PresentationEngineProps> = ({ shots, onExit }) => {
  const { settings } = useStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<number | null>(null);
  const progressRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  const current = shots[currentIndex];
  const next = shots[currentIndex + 1];
  const duration = ('duration' in current ? (current as any).duration : 3) * 1000; // ms
  const transitionType = ('transition' in current ? (current as any).transition : 'cut') as string;

  // Advance to next shot
  const advance = useCallback(() => {
    if (currentIndex >= shots.length - 1) {
      onExit();
      return;
    }
    
    if (transitionType === 'cut') {
      setCurrentIndex((i) => i + 1);
      setProgress(100);
      return;
    }

    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((i) => i + 1);
      setProgress(100);
      setIsTransitioning(false);
    }, transitionType === 'fade-to-black' ? 1000 : 600); 
  }, [currentIndex, shots.length, onExit, transitionType]);

  // Timer tick for progress bar
  useEffect(() => {
    if (isPaused || isTransitioning) return;

    startTimeRef.current = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        advance();
      } else {
        progressRef.current = requestAnimationFrame(tick);
      }
    };

    progressRef.current = requestAnimationFrame(tick);

    return () => {
      if (progressRef.current) cancelAnimationFrame(progressRef.current);
    };
  }, [currentIndex, isPaused, isTransitioning, duration, advance]);

  // Audio Playback Sync
  useEffect(() => {
    if (!audioRef.current) return;
    
    if (isPaused) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.log('Audio autoplay blocked:', e));
    }
  }, [isPaused]);

  // Keyboard controls
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((v) => !v);
      } else if (e.key === 'ArrowRight') {
        advance();
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
        setProgress(100);
      } else if (e.key === 'e' || e.key === 'E') {
        onExit();
        useStore.getState().setMode('shot-designer');
        useStore.getState().setActiveScene(shots[currentIndex]?.sceneId || useStore.getState().activeSceneId);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onExit, advance, currentIndex, shots]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col cursor-pointer select-none"
      style={{ backgroundColor: '#000' }}
      onClick={() => setIsPaused((v) => !v)}
    >
      {settings.masterAudioUrl && (
        <audio ref={audioRef} src={settings.masterAudioUrl} loop className="hidden" />
      )}

      {/* Shot image layer with crossfade */}
      <div className="flex-1 relative overflow-hidden">
        {/* Current image */}
        <div
          className="absolute inset-0 flex items-center justify-center transition-opacity"
          style={{ 
            opacity: isTransitioning && transitionType !== 'cut' ? 0 : 1,
            transitionDuration: transitionType === 'fade-to-black' ? '500ms' : '600ms'
          }}
        >
          {current?.url ? (
            current.type === 'video' ? (
              <video src={current.url} autoPlay loop muted playsInline className="max-w-full max-h-full object-contain" />
            ) : (
              <img src={current.url} alt="Shot" className="max-w-full max-h-full object-contain" />
            )
          ) : (
            <div className="text-2xl font-bold" style={{ color: 'var(--text-muted)' }}>
              No Image
            </div>
          )}
        </div>

        {/* Next image (crossfade in) */}
        {isTransitioning && next?.url && transitionType === 'cross-fade' && (
          <div className="absolute inset-0 flex items-center justify-center animate-fade-in" style={{ animationDuration: '600ms' }}>
            {next.type === 'video' ? (
              <video src={next.url} autoPlay loop muted playsInline className="max-w-full max-h-full object-contain" />
            ) : (
              <img src={next.url} alt="Next Shot" className="max-w-full max-h-full object-contain" />
            )}
          </div>
        )}

        {/* Pause indicator */}
        {isPaused && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-black/60 backdrop-blur-sm">
              <div className="flex gap-1.5">
                <div className="w-3 h-8 rounded" style={{ backgroundColor: 'var(--accent)' }} />
                <div className="w-3 h-8 rounded" style={{ backgroundColor: 'var(--accent)' }} />
              </div>
              <span className="text-sm font-bold" style={{ color: 'var(--text)' }}>PAUSED</span>
            </div>
          </div>
        )}

        {/* Scene transition indicator */}
        {next && current.sceneId !== next.sceneId && !isTransitioning && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[10px]
            font-bold uppercase tracking-widest font-black backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', color: 'var(--accent)' }}>
            Scene Transition →
          </div>
        )}
      </div>

      {/* Subtitle bar (Director's Notes) */}
      {current?.note && (
        <div className="shrink-0 px-8 py-4 text-center"
          style={{
            background: 'linear-gradient(transparent, rgba(0,0,0,0.85))',
          }}>
          <p className="text-sm md:text-base font-light leading-relaxed tracking-wide max-w-3xl mx-auto"
            style={{
              color: 'var(--text)',
              textShadow: '0 2px 8px rgba(0,0,0,0.8)',
              animation: 'subtitle-slide-up 0.4s ease-out both',
            }}
            key={currentIndex} // re-trigger animation on change
          >
            {current.note}
          </p>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-1 shrink-0 relative" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>
        <div
          className="h-full transition-none"
          style={{
            width: `${progress}%`,
            backgroundColor: 'var(--accent)',
          }}
        />
      </div>

      {/* Shot counter */}
      <div className="absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-mono backdrop-blur-sm"
        style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'var(--text-muted)' }}>
        {currentIndex + 1} / {shots.length}
      </div>

      {/* Controls hint */}
      <div className="absolute bottom-6 right-6 text-sm font-mono space-y-0.5 text-right"
        style={{ color: 'rgba(255,255,255,0.25)' }}>
        <div>SPACE — Pause/Resume</div>
        <div>← → — Navigate</div>
        <div>ESC — Exit</div>
        <div>E — Edit Source</div>
      </div>
    </div>
  );
};
