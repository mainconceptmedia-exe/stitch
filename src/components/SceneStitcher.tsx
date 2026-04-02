import React, { useMemo, useState } from 'react';
import { Reorder } from 'framer-motion';
import {
  Film, Play, ChevronRight, Clock, Scissors, X
} from 'lucide-react';
import { useStore, ProductionScene, TimelineShot } from '../store/useStore';
import { PresentationEngine } from './PresentationEngine';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SceneBlock {
  scene: ProductionScene;
  shots: TimelineShot[];
  totalDuration: number;
}

// ─── Scene Block Card ─────────────────────────────────────────────────────────

const SceneBlockCard: React.FC<{
  block: SceneBlock;
  index: number;
  isActive: boolean;
  onClick: () => void;
}> = ({ block, index, isActive, onClick }) => {
  const thumbnail = block.shots[0]?.url;

  return (
    <Reorder.Item
      value={block.scene}
      onClick={onClick}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`
        relative flex-shrink-0 w-52 rounded-2xl overflow-hidden border-2 cursor-grab
        active:cursor-grabbing transition-all duration-200 select-none
        ${isActive
          ? 'border-cyan-500 shadow-lg shadow-cyan-900/60'
          : 'border-slate-700 hover:border-slate-500'}
      `}
    >
      {/* Thumbnail Stack */}
      <div className="relative aspect-video bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
        {thumbnail ? (
          block.shots[0]?.type === 'video' ? (
            <video src={thumbnail} className="w-full h-full object-cover" autoPlay loop muted playsInline />
          ) : (
            <img src={thumbnail} alt={block.scene.name} className="w-full h-full object-cover" />
          )
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Film size={28} className="text-slate-700" />
          </div>
        )}

        <div className="absolute -bottom-1 -right-1 -z-10 w-full h-full rounded-2xl
          bg-slate-800 border border-slate-700" />

        <div className="absolute top-2 right-2 bg-black/70 px-2 py-0.5 rounded-full
          text-sm text-cyan-400 font-bold border border-cyan-900/60">
          {block.shots.length} shot{block.shots.length !== 1 ? 's' : ''}
        </div>

        {isActive && (
          <div className="absolute inset-0 bg-cyan-500/10 border-2 border-cyan-500 rounded-2xl
            flex items-center justify-center">
            <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
          </div>
        )}
      </div>

      <div className="bg-slate-900/90 px-3 py-2 border-t border-slate-800">
        <div className="flex items-center gap-1 mb-0.5">
          <span className="text-sm text-slate-600 font-mono">#{index + 1}</span>
          <p className="text-sm font-bold text-slate-100 truncate">{block.scene.name}</p>
        </div>
        <div className="flex items-center gap-1">
          <Clock size={9} className="text-slate-600" />
          <span className="text-sm text-slate-200">
            {block.totalDuration}s
          </span>
          {block.shots.length > 0 && (
            <span className="text-sm text-slate-700 ml-auto truncate">
              {block.shots.map((s) => `${s.duration}s`).join(' · ')}
            </span>
          )}
        </div>
      </div>
    </Reorder.Item>
  );
};

// ─── SceneStitcher ──────────────────────────────────────────────────────────

export const SceneStitcher: React.FC = () => {
  const { scenes, sceneOrder, reorderScenes, clips, addClipToTimeline, removeFromTimeline, updateTimelineDuration, updateTimelineTransition, splitTimelineShot, reorderTimeline } = useStore();

  const [playing, setPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState<'assembly' | 'clip'>('assembly');
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [selectedSceneId, setSelectedSceneId] = useState<string>('');

  // Auto-select first scene if none selected
  React.useEffect(() => {
    if (!selectedSceneId && scenes.length > 0) {
      setSelectedSceneId(scenes[0].id);
    }
  }, [scenes, selectedSceneId]);

  // Build ordered block list from sceneOrder
  const orderedBlocks = useMemo<SceneBlock[]>(() => {
    const knownIds = new Set(sceneOrder);
    const extraIds = scenes.filter((s) => !knownIds.has(s.id)).map((s) => s.id);
    const fullOrder = [...sceneOrder, ...extraIds];

    return fullOrder
      .map((id) => scenes.find((s) => s.id === id))
      .filter((s): s is ProductionScene => !!s)
      .map((scene) => ({
        scene,
        shots: scene.timeline,
        totalDuration: scene.timeline.reduce((acc, t) => acc + t.duration, 0),
      }));
  }, [scenes, sceneOrder]);

  const totalRuntime = orderedBlocks.reduce((acc, b) => acc + b.totalDuration, 0);
  const totalShots = orderedBlocks.reduce((acc, b) => acc + b.shots.length, 0);

  const handleReorder = (reorderedScenes: ProductionScene[]) => {
    reorderScenes(reorderedScenes.map((s) => s.id));
  };

  const selectedScene = scenes.find((s) => s.id === selectedSceneId);

  return (
    <div className="flex flex-col h-full bg-black text-slate-200">
      {/* Header Tabs */}
      <div className="h-14 shrink-0 border-b border-slate-800 bg-slate-950 flex items-center px-6 gap-6">
        <button
          onClick={() => setActiveTab('assembly')}
          className={`flex items-center gap-2 h-full font-bold uppercase tracking-widest text-sm border-b-2 transition-colors ${
            activeTab === 'assembly' ? 'border-cyan-500 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Film size={16} />
          Master Assembly
        </button>
        <button
          onClick={() => setActiveTab('clip')}
          className={`flex items-center gap-2 h-full font-bold uppercase tracking-widest text-sm border-b-2 transition-colors ${
            activeTab === 'clip' ? 'border-violet-500 text-violet-400' : 'border-transparent text-slate-500 hover:text-slate-300'
          }`}
        >
          <Scissors size={16} />
          Clip Stitcher
        </button>
        
        <div className="ml-auto text-xs text-slate-500 flex items-center gap-3">
          <span>{orderedBlocks.length} scenes</span>
          <span>&middot;</span>
          <span>{totalShots} shots</span>
          <span>&middot;</span>
          <span className="text-slate-300 font-mono">{totalRuntime}s total</span>
        </div>

        {/* Play Film Button */}
        <button
          onClick={() => setPlaying(true)}
          disabled={totalShots === 0}
          className="ml-4 flex items-center gap-2 px-4 py-1.5 bg-cyan-600 hover:bg-cyan-500
            disabled:opacity-30 disabled:cursor-not-allowed text-sm font-bold rounded-xl
            transition-colors shadow-lg shadow-cyan-900/40 text-white"
        >
          <Play size={14} />
          Screen Film
        </button>
      </div>

      {activeTab === 'assembly' && (
        <>
          <div className="px-6 py-3 border-b border-slate-900 bg-slate-950/50">
            <p className="text-xs text-slate-500">
              Drag scene blocks to set story order. Click a block to preview its shots below. Master Assembly dictates playback sequence.
            </p>
          </div>
          <div className="flex-1 overflow-x-auto overflow-y-auto vault-scroll p-6">
            {orderedBlocks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 gap-3">
                <Film size={48} />
                <p className="text-sm">Create scenes and add shots to start stitching.</p>
              </div>
            ) : (
              <>
                <Reorder.Group
                  axis="x"
                  values={orderedBlocks.map((b) => b.scene)}
                  onReorder={handleReorder}
                  className="flex gap-4 pb-4"
                  style={{ minWidth: 'max-content' }}
                >
                  {orderedBlocks.map((block, i) => (
                    <React.Fragment key={block.scene.id}>
                      <SceneBlockCard
                        block={block}
                        index={i}
                        isActive={activeBlockId === block.scene.id}
                        onClick={() =>
                          setActiveBlockId((prev) =>
                            prev === block.scene.id ? null : block.scene.id,
                          )
                        }
                      />
                      {i < orderedBlocks.length - 1 && (
                        <div className="flex items-center self-center flex-shrink-0">
                          <div className="h-px w-6 bg-slate-800" />
                          <ChevronRight size={14} className="text-slate-700" />
                          <div className="h-px w-6 bg-slate-800" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </Reorder.Group>

                {activeBlockId && (() => {
                  const block = orderedBlocks.find((b) => b.scene.id === activeBlockId);
                  if (!block) return null;
                  return (
                    <div className="mt-6 border-t border-slate-800 pt-5">
                      <p className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-3">
                        <span className="text-white">{block.scene.name}</span> — Shot Preview
                      </p>
                      {block.shots.length === 0 ? (
                        <p className="text-sm text-slate-700">No shots in timeline for this scene.</p>
                      ) : (
                        <div className="flex gap-3 overflow-x-auto pb-2 vault-scroll-x">
                          {block.shots.map((shot, si) => (
                            <div
                              key={shot.shotId}
                              className="flex-shrink-0 w-40 rounded-xl border border-slate-800 overflow-hidden bg-slate-900"
                            >
                              <div className="aspect-video relative bg-slate-800">
                                {shot.url
                                  ? shot.type === 'video' 
                                      ? <video src={shot.url} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                                      : <img src={shot.url} alt="" className="w-full h-full object-cover" />
                                  : <Film size={16} className="absolute inset-0 m-auto text-slate-700" />
                                }
                                <div className="absolute top-1 left-1 bg-black/60 text-cyan-400 text-sm font-bold px-1.5 py-0.5 rounded">
                                  {si + 1}
                                </div>
                              </div>
                              <div className="px-2 py-1 flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                  <Clock size={9} className="text-slate-600" />
                                  <span className="text-sm text-slate-200">{shot.duration}s</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
          </div>
        </>
      )}

      {activeTab === 'clip' && (
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Top Panel: Scene Selection & Timeline */}
          <div className="h-1/2 min-h-64 border-b border-slate-800 flex flex-col bg-slate-950">
            <div className="px-6 py-4 flex items-center gap-4 bg-slate-900 border-b border-slate-800">
               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Compile To Scene:</label>
               <select 
                 className="bg-black border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-bold text-white outline-none focus:border-violet-500"
                 value={selectedSceneId}
                 onChange={(e) => setSelectedSceneId(e.target.value)}
               >
                 {scenes.map(s => (
                   <option key={s.id} value={s.id}>{s.name || 'Untitled Scene'}</option>
                 ))}
               </select>
            </div>
            <div className="flex-1 overflow-x-auto p-6 vault-scroll-x bg-black">
              {selectedScene && selectedScene.timeline.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-600 text-sm border border-dashed border-slate-800 rounded-2xl">
                   Drag or add clips from the Master Pool below to build the scene timeline.
                </div>
              ) : selectedScene && (
                <Reorder.Group
                  axis="x"
                  values={selectedScene.timeline}
                  onReorder={(newTimeline) => reorderTimeline(selectedScene.id, newTimeline)}
                  className="flex gap-3 h-full items-center"
                >
                  {selectedScene.timeline.map((shot, si) => (
                    <Reorder.Item
                      key={shot.shotId}
                      value={shot}
                      className="h-full aspect-video flex-shrink-0 relative rounded-xl border-2 border-slate-700 overflow-hidden bg-slate-900 group cursor-grab active:cursor-grabbing"
                    >
                      {shot.type === 'video' ? (
                        <video src={shot.url} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                      ) : (
                        <img src={shot.url} className="w-full h-full object-cover" alt="" />
                      )}
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/60 rounded text-xs font-bold text-violet-400">
                         Shot {si + 1}
                      </div>

                      <button 
                         onClick={() => removeFromTimeline(selectedScene.id, shot.shotId)}
                         className="absolute top-2 right-2 p-1.5 bg-red-900/80 hover:bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                         <X size={14} />
                      </button>

                      <div className="absolute bottom-0 w-full bg-black/80 backdrop-blur-md px-2 py-1 flex items-center justify-between border-t border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
                         <div className="flex gap-2 items-center">
                           <div className="flex flex-col">
                             <input 
                               type="number" 
                               min={0.5} 
                               step={0.5} 
                               value={shot.duration} 
                               onChange={(e) => updateTimelineDuration(selectedScene.id, shot.shotId, parseFloat(e.target.value) || 1)}
                               className="w-12 bg-transparent text-white font-bold text-xs outline-none border-b border-transparent focus:border-violet-500"
                             />
                           </div>
                           <div className="flex flex-col border-l border-white/20 pl-2">
                             <select 
                               className="w-16 bg-transparent text-white font-bold text-xs outline-none border-b border-transparent focus:border-violet-500"
                               value={shot.transition || 'cut'}
                               onChange={(e) => updateTimelineTransition(selectedScene.id, shot.shotId, e.target.value as any)}
                             >
                               <option value="cut" className="bg-slate-900">Cut</option>
                               <option value="cross-fade" className="bg-slate-900">Fade</option>
                               <option value="fade-to-black" className="bg-slate-900">Black</option>
                             </select>
                           </div>
                         </div>
                         <button
                           title="Split Clip (Blade Tool)"
                           onClick={() => splitTimelineShot(selectedScene.id, shot.shotId)}
                         >
                            <Scissors size={14} className="text-violet-400 hover:text-white transition-colors" />
                         </button>
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}
            </div>
          </div>

          {/* Bottom Panel: Global Clip Pool */}
          <div className="flex-1 overflow-y-auto p-6 bg-slate-900 vault-scroll">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Master Asset Pool <span className="text-xs font-normal text-slate-500 ml-2">({clips.length} clips)</span></h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4">
              {clips.length === 0 ? (
                 <div className="col-span-full py-10 text-center text-slate-600 text-sm">
                   Generate clips in the Shot Designer to populate the pool.
                 </div>
              ) : (
                clips.map(clip => (
                  <div key={clip.id} className="group relative rounded-lg overflow-hidden border border-slate-800 bg-black aspect-video cursor-pointer" onClick={() => addClipToTimeline(selectedSceneId, clip)}>
                    {clip.type === 'image' ? (
                      <img src={clip.url} alt="" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-violet-500">
                        <Play size={24} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-violet-600/0 group-hover:bg-violet-600/40 flex items-center justify-center transition-all">
                       <div className="bg-black px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-xl opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                         + Add to Scene
                       </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Playback Overlay */}
      {playing && (
        <PresentationEngine
          shots={orderedBlocks.flatMap((b) => b.shots)}
          onExit={() => setPlaying(false)}
        />
      )}
    </div>
  );
};
