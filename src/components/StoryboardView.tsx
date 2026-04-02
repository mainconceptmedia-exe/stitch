import React, { useState } from 'react';
import { useStore, DraftShot } from '../store/useStore';
import { Play, Camera, Film, Wand2, Settings2, RotateCw, CheckCircle, ImagePlus, GitBranch, Maximize } from 'lucide-react';
import { motion, Reorder } from 'framer-motion';
import { Lightbox } from './common/Lightbox';
import { SHOT_ATLAS } from '../data/AtlasManifest';

const DraftCard: React.FC<{ shot: DraftShot; index: number; sceneId: string; isLocked: boolean }> = ({ shot, index, sceneId, isLocked }) => {
  const { updateDraftShot, addClip } = useStore();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [showExpandTooltip, setShowExpandTooltip] = useState(false);
  
  // Look up library metadata for the inspection view
  const atlasEntry = SHOT_ATLAS.find(a => a.id === shot.atlasId);

  const handleExecute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLocked) return;
    const productionPrompt = `${shot.story || 'Visual beat'} | Lens: ${shot.lens} | Angle: ${shot.angle} | Dolly: ${shot.dolly} | Lighting: ${shot.lighting}`;
    
    addClip({
      id: `clip-prod-${Date.now()}-${Math.random()}`,
      type: 'image',
      url: `https://placehold.co/400x225/0f172a/38bdf8?text=${encodeURIComponent('PRODUCTION\n' + productionPrompt.substring(0,20))}`,
      seed: shot.seed,
      timestamp: Date.now(),
      note: productionPrompt,
    });
  };

  return (
    <div 
      className={`relative w-full aspect-video [perspective:1000px] group cursor-pointer ${isLocked ? 'cursor-default' : ''}`}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        className="w-full h-full relative [transform-style:preserve-3d] transition-all duration-500"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
      >
        {/* Front */}
        <div className={`
          absolute inset-0 [backface-visibility:hidden] flex flex-col rounded-[24px] overflow-hidden bg-slate-950 border-2 transition-all duration-500 shadow-2xl
          ${isLocked ? 'border-slate-800' : 'border-white/5 group-hover:border-cyan-500/30'}
        `}>
          <div className="relative flex-1 bg-black overflow-hidden">
            <img src={shot.url} className={`w-full h-full object-cover transition-all duration-700 ${isLocked ? 'opacity-40 grayscale' : 'opacity-60 group-hover:scale-105 group-hover:opacity-80'}`} alt="Draft" />
            
            {/* Expand / Inspect Trigger */}
            <div className="absolute top-4 left-4 z-50">
              <button
                onMouseEnter={() => setShowExpandTooltip(true)}
                onMouseLeave={() => setShowExpandTooltip(false)}
                onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
                className="w-8 h-8 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white hover:text-cyan-400 flex items-center justify-center transition-all shadow-2xl"
              >
                <Maximize size={14} />
              </button>
              {showExpandTooltip && (
                <div className="absolute top-10 left-0 px-2 py-1 bg-black border border-cyan-400 rounded text-[8px] font-black text-cyan-400 whitespace-nowrap animate-in fade-in slide-in-from-top-1 duration-200 uppercase">
                  INSPECT_CLIP
                </div>
              )}
            </div>

            <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full border border-white/10 shadow-2xl">
               <div className={`w-1.5 h-1.5 rounded-full ${isLocked ? 'bg-slate-500' : 'bg-cyan-500 animate-pulse'}`} />
               <span className="text-[9px] font-black text-white uppercase tracking-[0.2em] font-outfit">
                 {isLocked ? 'LOCKED' : 'PRE-VIZ'} DRAFT // {index + 1}
               </span>
            </div>
            <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-[10px] font-black text-white font-outfit uppercase tracking-widest flex items-center gap-2 shadow-well">
               <span className="text-cyan-400">TIMING:</span> {shot.duration}S
            </div>
          </div>
          <div className="shrink-0 p-5 bg-slate-1000 flex items-center justify-between border-t border-white/5">
            <div className="flex flex-col gap-1 overflow-hidden pr-4">
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] font-outfit leading-none mb-1">SEQUENCE BEAT</span>
              <span className="text-[11px] font-bold text-slate-200 truncate leading-none font-outfit uppercase tracking-tighter">{shot.story || 'Visualizing cinematic beat...'}</span>
            </div>
            {!isLocked && (
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-white group-hover:bg-cyan-600/20 transition-all duration-300">
                <RotateCw size={14} className="group-hover:rotate-180 transition-transform duration-700" />
              </div>
            )}
          </div>
        </div>

        {/* Back */}
        <div 
          className={`absolute inset-0 [backface-visibility:hidden] rounded-[24px] border-2 p-5 flex flex-col gap-3 overflow-y-auto bg-slate-900 shadow-2xl transition-colors ${isLocked ? 'border-slate-800' : 'border-cyan-500/40'}`}
          style={{ transform: 'rotateY(180deg)' }}
          onClick={(e) => e.stopPropagation()} 
        >
          <div className="flex items-center justify-between shrink-0 mb-1">
            <span className={`text-xs font-black uppercase tracking-widest flex items-center gap-2 ${isLocked ? 'text-slate-500' : 'text-cyan-400'}`}>
              <Settings2 size={14}/> {isLocked ? 'LOCK_MODE_ACTIVE' : 'CONFIG_SHOT'}
            </span>
            <button 
              onClick={() => setIsFlipped(false)}
              className="p-1 hover:bg-slate-800 flex items-center justify-center rounded text-slate-400 transition-colors"
            >
              <RotateCw size={14} />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 block">ANGLE</label>
                <input 
                  type="text" 
                  disabled={isLocked}
                  value={shot.angle || ''} 
                  onChange={e => updateDraftShot(sceneId, shot.shotId, { angle: e.target.value })}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all disabled:opacity-50"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 block">LENS</label>
                <input 
                  type="text" 
                  disabled={isLocked}
                  value={shot.lens || ''} 
                  onChange={e => updateDraftShot(sceneId, shot.shotId, { lens: e.target.value })}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all disabled:opacity-50"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 block">CAMERA_MOVE</label>
                <input 
                  type="text" 
                  disabled={isLocked}
                  value={shot.dolly || ''} 
                  onChange={e => updateDraftShot(sceneId, shot.shotId, { dolly: e.target.value })}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all disabled:opacity-50"
                />
              </div>
              <div>
                <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 block">LIGHTING</label>
                <input 
                  type="text" 
                  disabled={isLocked}
                  value={shot.lighting || ''} 
                  onChange={e => updateDraftShot(sceneId, shot.shotId, { lighting: e.target.value })}
                  className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all disabled:opacity-50"
                />
              </div>
            </div>
            <div>
              <label className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1 block">INTENT_PROMPT</label>
              <textarea 
                disabled={isLocked}
                value={shot.story || ''} 
                onChange={e => updateDraftShot(sceneId, shot.shotId, { story: e.target.value })}
                className="w-full bg-slate-950 border border-white/5 rounded-lg px-3 py-2 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all resize-none h-16 disabled:opacity-50"
              />
            </div>
          </div>
          <button
            onClick={handleExecute}
            disabled={isLocked}
            className={`mt-auto w-full flex items-center justify-center gap-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl ${isLocked ? 'bg-slate-800 text-slate-600 grayscale cursor-not-allowed' : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 active:scale-[0.98]'}`}
          >
            {isLocked ? <CheckCircle size={16} /> : <ImagePlus size={16} />}
            {isLocked ? 'PRODUCTION_SYNCED' : 'EXECUTE_PRODUCTION_PULL'}
          </button>
        </div>
      </motion.div>

      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        mode="storyboard"
        image={shot.url}
        id={atlasEntry?.id || shot.shotId.substring(0, 8)}
        label={atlasEntry?.label || 'Custom Draft Shot'}
        description={atlasEntry?.description || shot.note || 'Storyboard Sequence Beat'}
        editableValue={shot.story}
        onEditChange={(val) => updateDraftShot(sceneId, shot.shotId, { story: val })}
        isLocked={isLocked}
      />
    </div>
  );
};

export const StoryboardView: React.FC<{ onPlay?: () => void }> = ({ onPlay }) => {
  const [activeTab, setActiveTab] = useState<'clips' | 'scenes'>('clips');
  const [draftPrompt, setDraftPrompt] = useState('');
  
  const { 
    scenes, 
    activeSceneId, 
    addDraftShot, 
    reorderDraftTimeline, 
    draftSceneOrder, 
    reorderDraftScenes,
    setActiveScene
  } = useStore();

  const activeScene = scenes.find(s => s.id === activeSceneId);
  const activeTimeline = activeScene?.draftTimeline || [];
  const isLocked = activeScene?.isLocked || false;

  const handleRenderDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftPrompt.trim() || !activeSceneId || isLocked) return;
    addDraftShot(activeSceneId, draftPrompt, Math.floor(Math.random() * 100000));
    setDraftPrompt('');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-slate-950 font-outfit">
      {/* Compact Unified Header */}
      <div className="shrink-0 border-b border-white/5 bg-slate-1000/80 backdrop-blur-xl px-6 py-4 flex items-center gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <Film size={20} className={isLocked ? 'text-slate-500' : 'text-pink-500'} />
          <div className="flex flex-col">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 leading-none mb-1">
              {isLocked ? 'PROTECTED_SEQUENCE' : 'STITCHER_ENGINE_V2'}
            </h2>
            <h3 className="text-sm font-black uppercase tracking-tighter text-white italic leading-none">
              DRAFT STORYBOARD // {activeScene?.name}
            </h3>
          </div>
        </div>
        
        <div className="flex items-center bg-slate-950/50 rounded-full p-1 border border-white/5 shrink-0 ml-auto">
          <button
            onClick={() => setActiveTab('clips')}
            className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'clips' ? 'bg-slate-800 text-cyan-400 shadow-xl border border-white/5' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Clips
          </button>
          <button
            onClick={() => setActiveTab('scenes')}
            className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === 'scenes' ? 'bg-slate-800 text-cyan-400 shadow-xl border border-white/5' : 'text-slate-600 hover:text-slate-400'}`}
          >
            Scenes
          </button>
        </div>

        {/* Render Pre-Viz Inline (Locked Check) */}
        {!isLocked && (
          <form onSubmit={handleRenderDraft} className="flex-1 flex gap-2 max-w-xl">
            <div className="relative flex-1">
              <input
                type="text"
                value={draftPrompt}
                onChange={e => setDraftPrompt(e.target.value)}
                placeholder="GENERATE DRAFT BEAT..."
                className="w-full h-11 bg-slate-900/50 border border-white/5 rounded-xl pl-10 pr-4 py-1.5 text-[11px] font-bold text-slate-200 outline-none focus:border-cyan-500/40 transition-all placeholder:text-slate-800 tracking-widest"
              />
              <Wand2 size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-700" />
            </div>
            <button
              type="submit"
              disabled={!draftPrompt.trim()}
              className="shrink-0 flex items-center gap-3 h-11 px-6 bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all disabled:opacity-50 shadow-xl"
            >
              <Camera size={14} />
              Render
            </button>
          </form>
        )}

        {isLocked && (
          <div className="flex-1 flex items-center gap-3 px-6 py-2 bg-slate-900/50 border border-slate-800 rounded-xl max-w-xl">
             <div className="w-2 h-2 rounded-full bg-slate-600 animate-pulse" />
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Production Lock Active - Sequence Immutability Guaranteed</span>
          </div>
        )}
      </div>

      {/* Main Sequencer Area */}
      <div className="flex-1 overflow-y-auto px-6 py-12 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          
          {activeTab === 'clips' ? (
            activeTimeline.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-24 text-slate-700 border-2 border-dashed border-white/5 rounded-[40px] bg-slate-950/50">
                <div className="w-20 h-20 rounded-[30px] bg-slate-900 flex items-center justify-center mb-6 shadow-2xl">
                  <Camera size={32} className="opacity-20" />
                </div>
                <h4 className="text-xl font-black uppercase tracking-tighter text-slate-500 mb-2">No Pre-Viz Signal Detected</h4>
                <p className="text-[11px] font-bold uppercase tracking-widest opacity-40">Render a visual beat or search the atlas to begin sequence construction.</p>
              </div>
            ) : (
              <Reorder.Group 
                values={activeTimeline} 
                onReorder={(newOrder) => !isLocked && activeSceneId && reorderDraftTimeline(activeSceneId, newOrder)}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {activeTimeline.map((shot, i) => (
                  <Reorder.Item 
                    key={shot.shotId} 
                    value={shot} 
                    drag={!isLocked}
                    className={`relative z-0 ${isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
                  >
                    <DraftCard shot={shot} index={i} sceneId={activeSceneId!} isLocked={isLocked} />
                  </Reorder.Item>
                ))}
              </Reorder.Group>
            )
          ) : (
            // Scenes Assembler
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                 <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] flex items-center gap-3">
                   <GitBranch size={14} className="text-cyan-500" /> SEQUENCE_ASSEMBLER
                 </h4>
                 <div className="px-3 py-1 bg-cyan-600/10 border border-cyan-500/20 text-cyan-400 text-[9px] font-black uppercase tracking-widest rounded-lg">
                    {draftSceneOrder.length} Master Segments
                 </div>
              </div>
              <Reorder.Group 
                values={draftSceneOrder} 
                onReorder={reorderDraftScenes}
                className="flex flex-col gap-3"
              >
                {draftSceneOrder.map((sceneId, index) => {
                  const scene = scenes.find(s => s.id === sceneId);
                  if (!scene) return null;
                  const draftCount = scene.draftTimeline.length;
                  const totalDur = scene.draftTimeline.reduce((acc, s) => acc + s.duration, 0);
                  const isCurrent = sceneId === activeSceneId;
                  const isSceneLocked = scene.isLocked;

                  return (
                    <Reorder.Item 
                      key={sceneId} 
                      value={sceneId}
                      className={`p-5 rounded-2xl border-2 flex items-center justify-between transition-all group ${isCurrent ? 'bg-slate-900 border-cyan-500/50 shadow-[0_0_40px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/20' : 'bg-slate-950 border-white/5 hover:bg-slate-900'}`}
                      onClick={() => setActiveScene(sceneId)}
                    >
                      <div className="flex items-center gap-6">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black transition-colors ${isCurrent ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-500 group-hover:text-white'}`}>
                          {index + 1}
                        </div>
                        <div>
                          <h3 className={`font-black uppercase tracking-tighter transition-colors ${isCurrent ? 'text-white italic' : 'text-slate-400 group-hover:text-slate-200'}`}>
                            {scene.name}
                          </h3>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{draftCount} SHOTS_DETECTED</p>
                            <div className="w-1 h-1 rounded-full bg-slate-800" />
                            <p className="text-[9px] font-black text-cyan-700 uppercase tracking-widest">{totalDur}S TOTAL_RUN</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        {isSceneLocked && (
                          <div className="px-2 py-0.5 bg-slate-800/80 border border-white/10 rounded text-[8px] font-black text-slate-500 uppercase tracking-widest">
                            LOCKED
                          </div>
                        )}
                        {isCurrent && (
                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,1)]" />
                        )}
                      </div>
                    </Reorder.Item>
                  );
                })}
               </Reorder.Group>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
