import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, 
  Layers, 
  Box as BoxIcon, 
  Sparkles, 
  Save,
  Trash2,
  Maximize2,
  Download
} from 'lucide-react';
import { Stage, StageHandle, LightingMode, MotionDescriptor } from './Stage';
import { ShotDesignerPanel } from './ShotDesignerPanel';
import { useStore } from '../store/useStore';

export const ShotDesignerMode: React.FC = () => {
  const stageRef = useRef<StageHandle>(null);
  const { 
    activeSceneId, 
    scenes, 
    addShot, 
    addPanelToTimeline,
    sceneObjects,
    removeSceneObject
  } = useStore();

  const [lightingMode, setLightingMode] = useState<LightingMode>('Default');
  const [activeMotion, setActiveMotion] = useState<MotionDescriptor | null>(null);

  const activeScene = scenes.find(s => s.id === activeSceneId);

  const handleCapture = async () => {
    if (!stageRef.current) return;
    
    // Normal Capture
    const snapshot = await stageRef.current.captureLayout();
    if (snapshot.imageDataUrl) {
      addShot({
        url: snapshot.imageDataUrl,
        seed: Math.floor(Math.random() * 1000000),
        timestamp: Date.now(),
        note: snapshot.motion?.prefix || 'Shot Layout',
      });
    }
  };

  const handlePublish = async () => {
    if (!stageRef.current) return;
    
    const snapshot = await stageRef.current.captureLayout();
    if (snapshot.imageDataUrl) {
      // Create a pseudo-atlas entry for the timeline
      const pseudoEntry = {
        id: `custom-${Date.now()}`,
        thumbnail: snapshot.imageDataUrl,
        description: snapshot.motion?.prefix || 'Custom Staged Shot',
        tags: ['custom', '3d-staging'],
        shot_code: snapshot.motion?.type || 'STAGING'
      };
      
      addPanelToTimeline(pseudoEntry as any);
    }
  };

  return (
    <div className="flex-1 flex overflow-hidden bg-slate-950">
      {/* ── Left: 3D Stage (Main Viewport) ── */}
      <div className="flex-1 relative border-r border-white/5">
        <Stage 
          ref={stageRef}
          lightingMode={lightingMode}
          onLightingChange={setLightingMode}
        />

        {/* Viewport UI Overlays */}
        <div className="absolute top-8 left-8 z-40 pointer-events-none">
           <div className="space-y-2">
              <div className="flex items-center gap-3 text-cyan-500/80 uppercase tracking-[0.4em] text-[10px] font-black">
                 <Camera size={14} />
                 <span>Staging Engine</span>
              </div>
              <h1 className="text-4xl font-black tracking-tighter text-slate-100 italic uppercase leading-none">
                 {activeScene?.name} <span className="text-cyan-500">Staging</span>
              </h1>
           </div>
        </div>

        {/* Capture Controls */}
        <div className="absolute top-8 right-8 z-40 flex items-center gap-3">
           <button 
             onClick={handleCapture}
             className="h-12 px-6 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-300 hover:bg-white/10 hover:text-white transition-all flex items-center gap-3"
           >
              <Save size={16} />
              Save to Gallery
           </button>
           <button 
             onClick={handlePublish}
             className="h-12 px-8 rounded-2xl bg-cyan-500 text-slate-950 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-cyan-400 transition-all shadow-[0_10px_30px_rgba(6,182,212,0.3)] flex items-center gap-3"
           >
              <Sparkles size={16} />
              Publish to Timeline
           </button>
        </div>

        {/* Motion Badge */}
        {activeMotion && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-10 left-1/2 -translate-x-1/2 z-40 bg-slate-900/80 backdrop-blur-3xl border border-cyan-500/30 px-6 py-3 rounded-2xl flex items-center gap-4 shadow-2xl"
          >
             <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
             <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-cyan-500">{activeMotion.type}</span>
                <span className="text-xs text-slate-400 font-medium">{activeMotion.description}</span>
             </div>
          </motion.div>
        )}
      </div>

      {/* ── Right: Designer Inspector ── */}
      <div className="w-[400px] shrink-0 flex flex-col bg-slate-900/50 backdrop-blur-3xl">
         <ShotDesignerPanel 
           onSnap={() => stageRef.current?.snapFrame()!}
           onPreview={(s, e) => stageRef.current?.previewCameraMotion(s, e)}
           onSetPose={(p) => stageRef.current?.setCameraPose(p)}
           onPlayPreset={(id) => stageRef.current?.playPreset(id)}
           onMotionChange={setActiveMotion}
           lightingMode={lightingMode}
           onLightingChange={setLightingMode}
         />
      </div>
    </div>
  );
};
