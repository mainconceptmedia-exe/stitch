import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Play, Sparkles, SlidersHorizontal, Settings2 } from 'lucide-react';

export const ClipsMode: React.FC = () => {
  const { clips, updateClip, addClip } = useStore();
  const [adjustNote, setAdjustNote] = useState<Record<string, string>>({});

  // Production Settings for Image-to-Video
  const [motionStrength, setMotionStrength] = useState(5);
  const [cameraShake, setCameraShake] = useState<'off' | 'low' | 'high'>('off');
  const [frameRate, setFrameRate] = useState<'24' | '30' | '60'>('24');

  const handleGenerateVideo = (clip: any) => {
    // Read HUD settings and prepend to prompt
    const settingsStr = `[Motion: ${motionStrength}/10, Shake: ${cameraShake}, FPS: ${frameRate}]`;
    const finalPrompt = `${settingsStr} ${adjustNote[clip.id] || clip.note || 'Default animation'}`;
    
    // Create new Video Clip
    addClip({
      id: `clip-video-${Date.now()}`,
      type: 'video',
      url: `https://placehold.co/400x225/3b0764/a855f7?text=${encodeURIComponent('GENERATED VIDEO\n' + settingsStr)}`,
      seed: Math.floor(Math.random() * 100000),
      timestamp: Date.now(),
      note: finalPrompt
    });
    alert("Video Generation Started!");
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-slate-100 p-8 h-full overflow-y-auto w-full">
      <div className="flex items-center justify-between mb-8 relative">
        <div>
          <h1 className="text-3xl font-black tracking-widest text-cyan-500 uppercase">Clips & Assets</h1>
          <p className="text-slate-400 mt-2">Master asset pool for all rendered clips and images.</p>
        </div>
        
        {/* Floating Clips Generation HUD - Top Left Glassmorphic Case */}
        <div className="absolute left-0 top-0 bg-slate-900/40 backdrop-blur-2xl border border-white/10 p-6 rounded-2xl shadow-2xl w-80 z-20 flex flex-col gap-4 transform -translate-y-4">
          <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase text-[10px] tracking-[0.2em] border-b border-white/5 pb-3">
            <Sparkles size={14} className="text-violet-400" /> 
            <span>Production Engine</span>
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-[9px] text-slate-400 uppercase font-black tracking-widest mb-2 px-1">
                <span>Motion Dynamics</span>
                <span className="text-cyan-400">{motionStrength * 10}%</span>
              </div>
              <div className="relative h-1.5 bg-slate-950/50 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-600 to-violet-600 rounded-full"
                  style={{ width: `${motionStrength * 10}%` }}
                />
                <input 
                  type="range" min="1" max="10" 
                  value={motionStrength} onChange={e => setMotionStrength(Number(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-[9px] text-slate-500 uppercase font-black tracking-widest px-1">Vibration</label>
                <select 
                  value={cameraShake} onChange={e => setCameraShake(e.target.value as any)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-200 outline-none focus:border-cyan-500/50 appearance-none"
                >
                  <option value="off">STABLE</option>
                  <option value="low">DYNAMIC</option>
                  <option value="high">CHAOTIC</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[9px] text-slate-500 uppercase font-black tracking-widest px-1">Temporal</label>
                <select 
                  value={frameRate} onChange={e => setFrameRate(e.target.value as any)}
                  className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-2 text-[10px] font-bold text-slate-200 outline-none focus:border-cyan-500/50 appearance-none"
                >
                  <option value="24">24 FPS</option>
                  <option value="30">30 FPS</option>
                  <option value="60">60 FPS</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {clips.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-600 border border-slate-800 rounded-2xl border-dashed">
            No assets generated yet.
          </div>
        ) : (
          clips.map((clip) => (
            <div key={clip.id} className="flex flex-col rounded-xl bg-slate-900 border border-slate-800 overflow-hidden group">
              {/* Specialized Header for Visual Beats */}
              {(clip.isVisualBeat || clip.type === 'beat') && (
                <div className="border-b border-slate-800 bg-slate-800/50 p-2 flex items-center gap-2 shrink-0">
                  <select 
                    value={clip.beatType || 'scene_heading'}
                    onChange={(e) => updateClip(clip.id, { beatType: e.target.value as any })}
                    className="bg-slate-900 text-[10px] uppercase font-bold text-cyan-400 border border-slate-700 rounded px-2 py-1 outline-none focus:border-cyan-500"
                  >
                    <option value="scene_heading">Scene</option>
                    <option value="action">Action</option>
                    <option value="dialogue">Dialogue</option>
                    <option value="character">Character</option>
                  </select>
                  <input
                    type="text"
                    value={clip.shotName || ''}
                    onChange={(e) => updateClip(clip.id, { shotName: e.target.value })}
                    placeholder="Shot Name..."
                    className="flex-1 bg-slate-900 text-xs px-2 py-1 rounded border border-slate-700 text-slate-200 outline-none focus:border-cyan-500"
                  />
                </div>
              )}

              <div className="relative aspect-video bg-black">
                {clip.type === 'image' ? (
                  <img src={clip.url} className="w-full h-full object-cover border-b border-slate-800" alt="Clip" />
                ) : clip.type === 'beat' && !clip.url ? (
                  <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-600 border-b border-slate-800">
                    <span className="text-[10px] uppercase tracking-widest font-black">Pending Render</span>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-950 text-cyan-600 border-b border-slate-800">
                    <Play size={48} className="opacity-50" />
                  </div>
                )}
                {clip.type === 'image' && (
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity flex-col gap-3">
                     <button 
                       onClick={() => handleGenerateVideo(clip)}
                       className="flex items-center gap-2 px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white rounded-lg font-bold text-sm shadow-lg"
                     >
                        <Sparkles size={14} />
                        Generate Video
                     </button>
                  </div>
                )}
                <div className="absolute top-2 left-2 bg-black/60 backdrop-blur px-2 py-0.5 rounded text-[10px] font-mono text-cyan-400 uppercase tracking-wider border border-white/10">
                  {clip.type === 'beat' || clip.isVisualBeat ? 'BEAT' : clip.type}
                </div>
              </div>
              
              <div className="p-4 flex flex-col gap-3">
                <div className="text-xs text-slate-400 font-mono line-clamp-2" title={clip.note}>
                  {clip.note || 'No description'}
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={adjustNote[clip.id] || ''}
                    onChange={(e) => setAdjustNote(prev => ({ ...prev, [clip.id]: e.target.value }))}
                    placeholder="Adjust prompt..."
                    className="flex-1 bg-slate-950 text-xs px-2 py-1.5 rounded border border-slate-800 focus:border-cyan-700 outline-none"
                  />
                  <button className="p-1.5 bg-slate-800 text-slate-300 hover:text-white hover:bg-cyan-800 rounded mb-auto">
                    <SlidersHorizontal size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
