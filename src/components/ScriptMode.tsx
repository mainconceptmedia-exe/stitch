import React, { useState, useEffect } from 'react';
import { Layers, FileText, Wand2, Search, Lock, ShieldAlert } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ShotAtlasEntry } from '../data/AtlasManifest';
import { StoryboardCard } from './StoryboardCard';

export const ScriptMode: React.FC = () => {
  const { masterAtlas, scenes, activeSceneId, pushShotToActiveScene } = useStore();
  const [scriptText, setScriptText] = useState(SAMPLE_SCRIPT);
  const [matchedArchetypes, setMatchedArchetypes] = useState<ShotAtlasEntry[]>([]);

  const activeScene = scenes.find(s => s.id === activeSceneId);
  const isLocked = activeScene?.isLocked || false;

  // Simple keyword matching for the Atlas
  useEffect(() => {
    const tokens = scriptText.toLowerCase().split(/\W+/);
    const matches = masterAtlas.filter(entry => {
      const labelMatch = entry.label.toLowerCase().split(/\W+/).some(t => tokens.includes(t));
      const categoryMatch = entry.category.toLowerCase().split(/\W+/).some(t => tokens.includes(t));
      const intentMatch = Array.isArray(entry.technical.intent) 
        ? entry.technical.intent.some(i => tokens.includes(i.toLowerCase()))
        : entry.technical.intent ? tokens.includes(entry.technical.intent.toLowerCase()) : false;
      return labelMatch || categoryMatch || intentMatch;
    });
    setMatchedArchetypes(matches);
  }, [scriptText, masterAtlas]);

  return (
    <div className="flex-1 flex flex-col h-full bg-black font-outfit">
      {/* ── Header ── */}
      <div className={`h-20 border-b flex items-center justify-between px-10 transition-colors duration-500 shrink-0 ${isLocked ? 'bg-slate-900/40 border-slate-800' : 'bg-slate-950/20 border-slate-900'}`}>
        <div className="flex items-center gap-4">
           <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shadow-xl transition-colors ${isLocked ? 'bg-slate-800 border-slate-700 text-slate-500' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
             {isLocked ? <Lock size={20} /> : <FileText size={20} />}
           </div>
           <div className="flex flex-col">
              <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isLocked ? 'text-slate-600' : 'text-cyan-500'}`}>
                {isLocked ? 'PROTECTED_DOCUMENT' : 'SCREENPLAY_ENGINE_V4'}
              </span>
              <span className="text-xs font-bold text-slate-400 tracking-tight">ACT_01_SCENE_04.fdx <span className="text-[10px] text-slate-800 ml-2">// VER_1.0.4 {isLocked && '[LOCKED]'}</span></span>
           </div>
        </div>

        <div className="flex items-center gap-6">
           <button className="text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-white transition-colors duration-500">Export Final .PDF</button>
           <button 
             disabled={isLocked}
             className="group flex items-center gap-3 px-8 py-3 bg-cyan-600/10 border border-cyan-500/20 text-cyan-400 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-cyan-600/20 transition-all duration-500 disabled:opacity-20"
           >
              <Wand2 size={16} className="group-hover:rotate-12 transition-transform" /> 
              Analyze Narrative Beats
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* ── Left Pane: Screenplay Editor ── */}
        <div className="flex-1 overflow-y-auto px-12 lg:px-24 py-16 custom-scrollbar bg-slate-950/40 relative">
          {isLocked && (
            <div className="absolute top-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 rounded-full animate-in fade-in slide-in-from-top-4">
              <ShieldAlert size={12} className="text-slate-500" />
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Read-Only Mode Enabled</span>
            </div>
          )}
          
          <div className="max-w-2xl mx-auto space-y-12 relative z-10">
            <textarea
              value={scriptText}
              readOnly={isLocked}
              onChange={(e) => setScriptText(e.target.value)}
              className="w-full h-full min-h-[90vh] bg-transparent border-none outline-none resize-none font-mono text-lg leading-[1.8] text-slate-300 placeholder:text-slate-900 caret-cyan-500 selection:bg-cyan-500/20 disabled:cursor-not-allowed"
              spellCheck={false}
              placeholder="INT. CHAMBER - NIGHT (LATER)..."
            />
          </div>
          
          {/* Subtle Aesthetic Margin Line */}
          <div className="absolute left-8 lg:left-24 top-0 bottom-0 w-px bg-slate-900/50" />
          <div className="absolute left-10 lg:left-28 top-0 bottom-0 w-[0.5px] bg-slate-900/20" />
        </div>

        {/* ── Right Pane: Live Atlas Matcher ── */}
        <div className="w-[480px] border-l border-slate-900 bg-slate-1000/80 backdrop-blur-3xl flex flex-col overflow-hidden shadow-[-40px_0_100px_rgba(0,0,0,0.5)]">
          <div className="p-8 border-b border-slate-900 flex items-center justify-between shrink-0 bg-slate-950/40">
            <div className="flex items-center gap-4">
               <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-500">
                 <Layers size={16} />
               </div>
               <span className="text-[12px] font-black uppercase tracking-widest text-white italic">Contextual Matches</span>
            </div>
            <div className="flex items-center gap-2">
               {!isLocked && <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />}
               <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">{isLocked ? 'Index Static' : 'Live Sync'}</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar">
            {matchedArchetypes.length > 0 ? (
              matchedArchetypes.map(entry => (
                 <div key={entry.id} className="animate-in slide-in-from-right-8 duration-700">
                    <StoryboardCard 
                      shot={entry} 
                      onSelect={() => pushShotToActiveScene(entry.id)} 
                    />
                 </div>
              ))
            ) : (
              <div className="h-[60vh] flex flex-col items-center justify-center text-slate-800 text-center gap-8 opacity-20">
                 <div className="w-24 h-24 rounded-full border border-slate-900 flex items-center justify-center">
                    <Search size={40} strokeWidth={1} />
                 </div>
                 <div className="space-y-2">
                    <p className="text-[11px] font-black uppercase tracking-[0.3em]">
                      Atlas Search Pending
                    </p>
                    <p className="text-[9px] font-bold uppercase tracking-widest text-slate-700 max-w-[240px] leading-relaxed mx-auto">
                      Inject narrative context or cinematic keywords to bridge the script to visual archetypes.
                    </p>
                 </div>
              </div>
            )}
            
            {matchedArchetypes.length > 0 && (
               <div className="pt-8 text-center">
                  <p className="text-[9px] font-black text-slate-800 uppercase tracking-[0.4em] italic mb-8">End of Suggested Context</p>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const SAMPLE_SCRIPT = `INT. SUB-LEVEL CORE - NIGHT (LATER)

Cyan light pulses periodically. The atmosphere is thick with humidity and static.

KALLISTA (20s) moves with surgical precision towards the relay station. Her eyes reflect the flickering data layers.

KALLISTA
(whispering) 
Synchronizing... now.

A massive data wide shot shows the scale of the facility as the floor begins to rotate. A slow close up transition reveals the doubt in her eyes.
`;
