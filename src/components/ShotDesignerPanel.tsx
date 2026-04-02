import React, { useState } from 'react';
import {
  MapPin, Flag, Play, Trash2, Crosshair, ChevronDown, ChevronRight, Sun,
  MoveHorizontal, MoveVertical, ArrowUp, ArrowDown, ZoomIn, ZoomOut,
  Maximize, Minimize, TrendingUp, RefreshCw, RotateCw, Zap, Wind, Lock, ShieldAlert
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { CameraFrame, MotionDescriptor, classifyMotion, LightingMode, LIGHTING_PRESETS, CAMERA_PRESETS, CameraPreset } from './Stage';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface KeyframeSlot {
  label: 'Start' | 'End';
  frame: CameraFrame | null;
}

interface ShotDesignerPanelProps {
  onSnap: () => CameraFrame;
  onPreview: (start: CameraFrame, end: CameraFrame) => void;
  onSetPose: (pose: CameraFrame) => void;
  onPlayPreset: (presetId: string) => void;
  onMotionChange: (motion: MotionDescriptor | null) => void;
  lightingMode: LightingMode;
  onLightingChange: (mode: LightingMode) => void;
}

// ─── Coordinate Display ───────────────────────────────────────────────────────

const CoordBadge: React.FC<{ label: string; v: { x: number; y: number; z: number } }> = ({ label, v }) => (
  <div className="flex items-center gap-1 text-[10px] font-black tracking-widest font-outfit text-slate-400">
    <span className="text-slate-600 uppercase">{label}</span>
    <span className="text-cyan-400 ml-1">[{v.x.toFixed(1)} / {v.y.toFixed(1)} / {v.z.toFixed(1)}]</span>
  </div>
);

// ─── Keyframe Slot ────────────────────────────────────────────────────────────

interface FrameSlotProps {
  label: 'Start' | 'End';
  frame: CameraFrame | null;
  onSnap: () => void;
  onClear: () => void;
  disabled: boolean;
}

const FrameSlot: React.FC<FrameSlotProps> = ({ label, frame, onSnap, onClear, disabled }) => {
  const isStart = label === 'Start';
  const accentClass = isStart ? 'border-cyan-500/20 bg-cyan-950/20 shadow-[inset_0_0_20px_rgba(6,182,212,0.05)]' : 'border-indigo-500/20 bg-indigo-950/20 shadow-[inset_0_0_20px_rgba(99,102,241,0.05)]';
  const dotClass    = isStart ? 'bg-cyan-500' : 'bg-indigo-500';
  const textClass   = isStart ? 'text-cyan-400' : 'text-indigo-400';
  const Icon        = isStart ? MapPin : Flag;

  return (
    <div className={`rounded-2xl border transition-all duration-500 p-4 flex flex-col gap-3 ${accentClass}`}>
      <div className="flex items-center gap-2">
        <div className={`w-1.5 h-1.5 rounded-full ${dotClass} ${frame ? 'shadow-[0_0_10px_rgba(255,255,255,1)] animate-pulse' : 'opacity-20'}`} />
        <Icon size={14} className={textClass} />
        <span className={`text-[10px] font-black uppercase tracking-[0.2em] font-outfit ${textClass}`}>
          {label}_NODE
        </span>
        {frame && !disabled && (
          <button
            onClick={onClear}
            className="ml-auto text-slate-700 hover:text-red-500 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      {frame ? (
        <div className="flex flex-col gap-1 px-1">
          <div className="flex items-center justify-between mb-1">
            <CoordBadge label="pos" v={frame.position} />
            <div className={`text-[10px] font-black tracking-widest font-outfit px-2 py-0.5 rounded-lg border border-white/5 ${textClass}`}>
              FOV_{frame.fov.toFixed(0)}°
            </div>
          </div>
          <CoordBadge label="tgt" v={frame.target} />
        </div>
      ) : (
        <div className="flex items-center gap-2 px-1">
           <div className="w-1 h-3 bg-slate-900 rounded" />
           <p className="text-[10px] font-black uppercase tracking-widest text-slate-800 italic">No Coordinate Locked</p>
        </div>
      )}

      <button
        onClick={onSnap}
        disabled={disabled}
        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl disabled:opacity-20 disabled:cursor-not-allowed
          ${isStart
            ? 'bg-cyan-900/40 hover:bg-cyan-800/80 text-white border border-cyan-500/20 shadow-cyan-950/20'
            : 'bg-indigo-900/40 hover:bg-indigo-800/80 text-white border border-indigo-500/20 shadow-indigo-950/20'}
        `}
      >
        <Crosshair size={14} />
        Lock Transform
      </button>
    </div>
  );
};

// ─── ShotDesignerPanel ───────────────────────────────────────────────────────

export const ShotDesignerPanel: React.FC<ShotDesignerPanelProps> = ({
  onSnap,
  onPreview,
  onSetPose,
  onPlayPreset,
  onMotionChange,
  lightingMode,
  onLightingChange,
}) => {
  const { scenes, activeSceneId } = useStore();
  const [startFrame, setStartFrame] = useState<CameraFrame | null>(null);
  const [endFrame, setEndFrame] = useState<CameraFrame | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const activeScene = scenes.find(s => s.id === activeSceneId);
  const isLocked = activeScene?.isLocked || false;

  const motion: MotionDescriptor | null =
    startFrame && endFrame ? classifyMotion(startFrame, endFrame) : null;

  React.useEffect(() => {
    onMotionChange(motion);
  }, [startFrame, endFrame]);

  const handleSnap = (slot: 'start' | 'end') => {
    if (isLocked) return;
    const rawFrame = onSnap();
    const frame = JSON.parse(JSON.stringify(rawFrame));
    if (slot === 'start') setStartFrame(frame);
    else setEndFrame(frame);
  };

  const handlePreview = () => {
    if (!startFrame || !endFrame) return;
    setIsPreviewing(true);
    onPreview(startFrame, endFrame);
    setTimeout(() => setIsPreviewing(false), 3200);
  };

  return (
    <div className="h-full flex flex-col bg-slate-950/90 backdrop-blur-3xl border-l border-white/5 overflow-y-auto font-outfit custom-scrollbar">
      
      {/* Dynamic Header */}
      <div className={`h-14 shrink-0 border-b flex items-center px-6 gap-3 transition-colors duration-500 ${isLocked ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-1000/60 border-white/5'}`}>
        {isLocked ? (
          <ShieldAlert size={16} className="text-slate-500" />
        ) : (
          <Crosshair size={16} className="text-cyan-500 animate-pulse" />
        )}
        <div className="flex flex-col">
          <span className={`text-[10px] font-black uppercase tracking-[0.3em] leading-none mb-1 ${isLocked ? 'text-slate-600' : 'text-cyan-500'}`}>
            {isLocked ? 'SYSTEM_LOCKED' : 'OPTIC_DESIGNER_V4'}
          </span>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter">
            {isLocked ? 'READ_ONLY_ACCESS' : 'LUCID_CAMERA_ENGINE'}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6 p-6">
        
        {/* Camera Pose Library */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <MapPin size={14} className="text-slate-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Optic Presets</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((preset) => (
              <button
                key={preset}
                disabled={isLocked}
                onClick={() => onSetPose(CAMERA_PRESETS[preset])}
                className={`flex items-center justify-between py-2.5 px-4 bg-slate-900/40 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/20 rounded-xl text-[10px] font-bold text-slate-300 transition-all text-left uppercase tracking-tighter disabled:opacity-20 group`}
              >
                {preset}
                <ChevronRight size={10} className="text-slate-700 group-hover:text-cyan-500 transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Motion Dynamics Engine */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <Play size={14} className="text-slate-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Motion Library</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'pan-right', label: 'Pan R', icon: MoveHorizontal },
              { id: 'tilt-up', label: 'Tilt U', icon: MoveVertical },
              { id: 'dolly-in', label: 'Dolly In', icon: ZoomIn },
              { id: 'zoom-in', label: 'Zoom In', icon: Maximize },
              { id: 'whip-pan', label: 'Whip Pan', icon: Wind },
              { id: 'roll-spin', label: 'Epic Roll', icon: RotateCw },
              { id: 'vertigo', label: 'Vertigo', icon: Zap },
              { id: 'orbit-arc', label: 'Orbit Arc', icon: RefreshCw },
            ].map((p) => (
              <button
                key={p.id}
                disabled={isLocked}
                onClick={() => onPlayPreset(p.id)}
                className="flex items-center gap-2.5 py-2.5 px-4 bg-slate-950 border border-white/5 hover:border-cyan-500/40 rounded-xl text-[10px] font-bold text-slate-400 hover:text-white transition-all text-left uppercase tracking-widest disabled:opacity-20"
              >
                <p.icon size={12} className="text-slate-600" />
                <span className="truncate">{p.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Discrete Keyframe Nodes */}
        <div className="flex flex-col gap-2">
           <FrameSlot
             label="Start"
             frame={startFrame}
             disabled={isLocked}
             onSnap={() => handleSnap('start')}
             onClear={() => { setStartFrame(null); }}
           />
           <div className="flex items-center justify-center -my-3 relative z-10">
              <div className="w-10 h-10 rounded-full bg-slate-950 border-2 border-white/5 flex items-center justify-center text-slate-700 shadow-2xl">
                 <ArrowDown size={14} />
              </div>
           </div>
           <FrameSlot
             label="End"
             frame={endFrame}
             disabled={isLocked}
             onSnap={() => handleSnap('end')}
             onClear={() => { setEndFrame(null); }}
           />
        </div>

        {/* Predictive Motion Vector Badge */}
        {motion && (
          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-950/20 p-5 flex flex-col gap-2 shadow-[0_0_40px_rgba(6,182,212,0.05)]">
            <p className="text-[10px] text-cyan-500 font-black uppercase tracking-[0.3em]">VECTOR_INTERCEPT</p>
            <p className="text-lg font-black text-white italic uppercase tracking-tighter leading-none">{motion.type}</p>
            <p className="text-[11px] font-bold text-slate-400 tracking-tight leading-relaxed">{motion.description}</p>
          </div>
        )}

        {/* Global Action Terminal */}
        <button
          onClick={handlePreview}
          disabled={!startFrame || !endFrame || isPreviewing}
          className={`flex items-center justify-center gap-3 w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.3em] transition-all shadow-2xl disabled:opacity-20 disabled:cursor-not-allowed
            ${isPreviewing ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-cyan-400 border border-cyan-500/30 hover:bg-slate-800'}`}
        >
          {isPreviewing ? <RefreshCw size={14} className="animate-spin" /> : <Play size={14} />}
          {isPreviewing ? 'EXECUTING_PREVIEW' : 'INITIALIZE_SIMULATION'}
        </button>

        {/* Lighting Matrix */}
        <div className="flex flex-col gap-3 pt-6 border-t border-white/5">
          <div className="flex items-center gap-2 px-1">
            <Sun size={14} className="text-slate-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Illumination Matrix</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(LIGHTING_PRESETS) as LightingMode[]).filter(m => m !== 'Default').map((mode) => (
               <button
                 key={mode}
                 disabled={isLocked}
                 onClick={() => onLightingChange(mode)}
                 className={`py-3 px-4 rounded-xl text-[10px] font-black border transition-all truncate text-center uppercase tracking-widest disabled:opacity-20 ${
                   lightingMode === mode 
                     ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                     : 'bg-slate-950 border-white/5 text-slate-400 hover:border-slate-700 hover:text-white'
                 }`}
               >
                 {mode}
               </button>
            ))}
          </div>
        </div>

        {/* Clear Buffer */}
        {(startFrame || endFrame) && !isLocked && (
          <button
            onClick={() => { setStartFrame(null); setEndFrame(null); }}
            className="flex items-center justify-center gap-2 w-full py-3 text-[9px] font-black uppercase tracking-[0.2em] text-slate-700 hover:text-red-500/70 transition-colors"
          >
            <Trash2 size={12} />
            PURGE_DATA_BUFFER
          </button>
        )}
      </div>
    </div>
  );
};
