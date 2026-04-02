import React, { useState, useEffect } from 'react';
import { Plus, RefreshCw, Maximize, Trash2, GripVertical } from 'lucide-react';
import { ShotAtlasEntry } from '../data/AtlasManifest';
import { CameraPreViz } from './CameraPreViz';
import { useStore } from '../store/useStore';
import { Lightbox } from './common/Lightbox';

interface StoryboardCardProps {
  /** Accept either `shot` (Storyboard/Atlas context) or `entry` (legacy AtlasGrid) */
  shot?: ShotAtlasEntry;
  entry?: ShotAtlasEntry;
  onSelect?: () => void;
  instanceId?: string;
  dragHandleProps?: Record<string, any>;
}

export const StoryboardCard: React.FC<StoryboardCardProps> = ({ 
  shot: shotProp, 
  entry, 
  onSelect,
  instanceId,
  dragHandleProps
}) => {
  const shot = shotProp ?? entry!;

  const [isFlipped, setIsFlipped] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [showFlipTooltip, setShowFlipTooltip] = useState(false);
  const [showExpandTooltip, setShowExpandTooltip] = useState(false);
  const [showTrashTooltip, setShowTrashTooltip] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const { scenes, activeSceneId, overuseThreshold, currentMode, removeShotFromScene } = useStore();
  const scene = scenes.find(s => s.id === activeSceneId);
  const isLocked = scene?.isLocked || false;
  const usage = scene?.timeline.filter(t => t.atlasId === shot.id).length || 0;
  const isOverused = usage >= overuseThreshold;
  const isWhip = shot.movement?.toLowerCase().includes('whip');

  // Kick off Three.js animation 500ms after flip so card finishes rotating first
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isFlipped) {
      setShouldAnimate(false); // reset first so re-flipping replays
      timer = setTimeout(() => setShouldAnimate(true), 500);
    } else {
      setShouldAnimate(false);
    }
    return () => clearTimeout(timer);
  }, [isFlipped]);

  const borderClass = isLocked
    ? 'border-slate-500 shadow-none grayscale'
    : isWhip
      ? 'border-[#FF00FF] shadow-[0_0_20px_rgba(255,0,255,0.4)]'
      : isOverused
        ? 'border-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
        : 'border-slate-800 group-hover:border-cyan-500/40';

  const handleFlipToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLocked) setIsFlipped(prev => !prev);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (instanceId && activeSceneId) {
      removeShotFromScene(activeSceneId, instanceId);
    }
  };

  const isStoryboardMode = currentMode === 'storyboard';
  const showTrash = instanceId && isStoryboardMode;

  return (
    <div className="relative group w-full aspect-video [perspective:1200px] select-none font-outfit">
      {/* ── Drag Handle (Visible on hover) ── */}
      {dragHandleProps && !isLocked && (
        <div 
          {...dragHandleProps}
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-[60] opacity-0 group-hover:opacity-100 p-1 base-white text-slate-900 rounded shadow-[0_4px_20px_rgba(255,255,255,0.4)] cursor-grab active:cursor-grabbing hover:scale-110 transition-all bg-white"
        >
          <GripVertical size={20} strokeWidth={3} />
        </div>
      )}

      {/* ── Lightbox / Expand Trigger — top-left corner ── */}
      <div className="absolute top-3 left-3 z-50 pointer-events-auto">
        <button
          aria-label="Expand shot details"
          onMouseEnter={() => setShowExpandTooltip(true)}
          onMouseLeave={() => setShowExpandTooltip(false)}
          onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
          className="w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border backdrop-blur-md shadow-xl bg-black/60 text-white border-white/20 hover:bg-white/20 hover:border-white/40 group-hover:scale-105"
        >
          <Maximize size={16} />
        </button>

        {showExpandTooltip && (
          <div className="absolute -bottom-8 left-0 px-2 py-1 bg-black border border-cyan-400 rounded text-[9px] font-black text-cyan-400 whitespace-nowrap z-[100] pointer-events-none uppercase">
            FULLSCREEN_INSPECT
          </div>
        )}
      </div>

      {/* ── Flip Trigger — always visible, top-right corner ── */}
      <div className="absolute top-3 right-3 z-50 pointer-events-auto">
        <button
          id={`flip-btn-${shot.id}`}
          aria-label={isFlipped ? 'Return to front' : 'View FPV camera movement'}
          onMouseEnter={() => setShowFlipTooltip(true)}
          onMouseLeave={() => setShowFlipTooltip(false)}
          onClick={handleFlipToggle}
          disabled={isLocked}
          className={`
            w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 border backdrop-blur-md shadow-xl
            ${isFlipped
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)]'
              : 'bg-black/60 text-white border-white/20 hover:bg-white/20 hover:border-white/40'
            }
            ${isLocked ? 'opacity-30 cursor-not-allowed' : ''}
          `}
        >
          <RefreshCw
            size={16}
            className={`transition-transform duration-500 ${isFlipped ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dynamic tooltip */}
        {showFlipTooltip && (
          <div className="absolute -bottom-8 right-0 px-2 py-1 bg-black border border-cyan-400 rounded text-[9px] font-black text-cyan-400 whitespace-nowrap z-[100] pointer-events-none">
            {isFlipped ? 'RETURN TO FRONT' : 'VIEW FPV MOVEMENT'}
          </div>
        )}
      </div>

      {/* ── Trash Action — lower right corner (if instance) ── */}
      {showTrash && (
        <div className="absolute bottom-12 right-3 z-50 pointer-events-auto">
          <button
            aria-label="Remove shot from scene"
            onMouseEnter={() => setShowTrashTooltip(true)}
            onMouseLeave={() => setShowTrashTooltip(false)}
            onClick={handleRemove}
            disabled={isLocked}
            className={`
              p-2 transition-all duration-300 text-white/30 hover:text-red-500
              ${isLocked ? 'opacity-30 cursor-not-allowed' : 'hover:scale-110 active:scale-95'}
            `}
          >
            <Trash2 size={18} strokeWidth={2} />
          </button>

          {showTrashTooltip && (
            <div className="absolute -top-8 right-0 px-2 py-1 bg-black border border-red-500 rounded text-[9px] font-black text-red-500 whitespace-nowrap z-[100] pointer-events-none uppercase">
              REMOVE_INSTANCE
            </div>
          )}
        </div>
      )}

      {/* ── Card inner (flips) ── */}
      <div
        className={`
          relative w-full h-full transition-transform duration-600 [transform-style:preserve-3d]
          ${isFlipped ? '[transform:rotateY(180deg)]' : ''}
        `}
        style={{ transitionDuration: '600ms' }}
      >

        {/* ── FRONT: Tactical View ── */}
        <div
          className={`
            absolute inset-0 [backface-visibility:hidden] rounded-[12px] overflow-hidden
            bg-slate-950 border-2 transition-all duration-500 shadow-2xl
            ${borderClass}
          `}
        >
          {/* Sketch image */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-luminosity
                       group-hover:opacity-100 group-hover:mix-blend-normal
                       transition-all duration-1000 grayscale hover:grayscale-0"
            style={{ backgroundImage: `url(${shot.sketch_image})` }}
          />

          {/* Metadata Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black via-black/90 to-transparent">
            <div className="flex justify-between items-end">
              <div className="space-y-1">
                <h3 className={`text-2xl font-black uppercase tracking-tighter leading-none transition-colors duration-300 ${isFlipped && isMoving ? 'text-[#00F2FF] drop-shadow-[0_0_10px_rgba(0,242,255,0.4)]' : 'text-white'}`}>
                  {shot.label}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">IDENTIFIER:</span>
                  <p className="text-xs font-bold text-white uppercase truncate max-w-[180px]">
                    {shot.description}
                  </p>
                </div>
              </div>
              <p className="text-sm font-bold text-white tabular-nums uppercase">
                {shot.technical?.lens}
              </p>
            </div>
          </div>

          {/* Add-to-timeline hover action */}
          {onSelect && !isLocked && (
            <div className="absolute inset-0 bg-slate-1000/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[6px]">
              <button
                onClick={(e) => { e.stopPropagation(); onSelect(); }}
                className="w-14 h-14 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-[0_0_50px_rgba(6,182,212,0.4)]"
              >
                <Plus size={28} strokeWidth={4} />
              </button>
            </div>
          )}

          {/* Locked indicator */}
          {isLocked && (
            <div className="absolute top-3 left-3 px-2 py-1 bg-slate-800/80 border border-white/10 rounded text-[8px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <div className="w-1 h-1 rounded-full bg-slate-500 animate-pulse" />
              Scene Locked
            </div>
          )}
        </div>

        {/* ── BACK: FPV Pre-Viz Window ── */}
        <div
          className={`
            absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]
            rounded-[12px] overflow-hidden bg-slate-1000 border-2 shadow-2xl
            ${isWhip ? 'border-[#FF00FF]' : 'border-cyan-500/60'}
          `}
        >
          {/* Mount CameraPreViz as soon as card is flipped (shouldAnimate fires after delay) */}
          {isFlipped && (
            <CameraPreViz
              shotCode={shot.shot_code}
              movement={shot.movement}
              shouldAnimate={shouldAnimate}
              onMoveChange={setIsMoving}
              onClose={() => setIsFlipped(false)}
            />
          )}

          {/* Shot title overlay on back */}
          <div className="absolute top-3 left-1/2 -translate-x-1/2 pointer-events-none z-50 w-full text-center px-4">
            <h3 className={`text-lg font-black uppercase tracking-tighter drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] transition-colors duration-300 ${isMoving ? 'text-[#00F2FF]' : 'text-white'}`}>
              {shot.label}
            </h3>
          </div>
        </div>
      </div>
      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        mode={isStoryboardMode ? 'storyboard' : 'brainstorm'}
        image={shot.sketch_image || shot.thumbnail}
        id={shot.id}
        label={shot.label}
        description={shot.description}
        instanceId={instanceId}
        isLocked={isLocked}
      />
    </div>
  );
};
