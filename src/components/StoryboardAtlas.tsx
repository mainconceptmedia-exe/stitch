import React, { useState } from 'react';
import { Search, Filter, Layers, List, ChevronDown, Maximize, Camera, Move, Zap, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { SHOT_ATLAS } from '../data/AtlasManifest';
import { StoryboardCard } from './StoryboardCard';

const CATEGORIES = [
  { 
    id: 'Size', 
    label: 'Shot Size', 
    icon: Maximize, 
    options: ['SZ-EWS', 'SZ-WS', 'SZ-FS', 'SZ-MWS', 'SZ-CS', 'SZ-MS', 'SZ-MCU', 'SZ-CU', 'SZ-ECU', 'SZ-EST'] 
  },
  { 
    id: 'Angle', 
    label: 'Camera Angle', 
    icon: Camera, 
    options: ['AN-EYE', 'AN-LOW', 'AN-HIGH', 'AN-DUTCH', 'AN-BIRD', 'AN-WORM'] 
  },
  { 
    id: 'Movement', 
    label: 'Camera Movement', 
    icon: Move, 
    options: ['MV-PAN', 'MV-TILT', 'MV-DOLLY-IN', 'MV-DOLLY-OUT', 'MV-TRUCK', 'MV-PED', 'MV-ZOOM', 'MV-TRACKING', 'MV-ARC', 'MV-WHIP'] 
  }
];

export const StoryboardAtlas: React.FC = () => {
  const { 
    scenes,
    activeSceneId,
    activeAtlasFilters, 
    atlasSearchQuery, 
    setAtlasSearchQuery,
    addPanelToTimeline,
    toggleAtlasFilter 
  } = useStore();

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // ─── Logic: Filter to "Scene Only" + Search ───
  const activeScene = scenes.find(s => s.id === activeSceneId);
  
  const filteredShots = SHOT_ATLAS.filter(shot => {
    // 1. Search filter
    const matchesSearch = shot.label.toLowerCase().includes(atlasSearchQuery.toLowerCase()) ||
                         shot.description.toLowerCase().includes(atlasSearchQuery.toLowerCase());
    
    // 2. Category filter
    const matchesCategory = activeAtlasFilters.length === 0 || 
                           activeAtlasFilters.includes(shot.category);
    
    // 3. Scene Membership Filter: Only show shots that are in the active scene's timeline
    const inScene = activeScene?.timeline.some(t => t.atlasId === shot.id);

    return matchesSearch && matchesCategory && inScene;
  });

  const handleFilterClick = (opt: string) => {
    toggleAtlasFilter(opt);
    setTimeout(() => setIsFilterOpen(false), 300);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 overflow-hidden">
      {/* ── Top Navigation / Search ── */}
      <header className="p-8 pb-6 border-b border-white/5 bg-slate-950/80 backdrop-blur-3xl sticky top-0 z-40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-cyan-500/80 uppercase tracking-[0.4em] text-[10px] font-black">
              <Layers size={14} />
              <span>Scene Selection</span>
            </div>
            <h1 className="text-3xl font-black tracking-tighter text-slate-100 italic uppercase leading-none">
              Scene <span className="text-cyan-500">{activeScene?.name}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-full lg:w-80 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-cyan-500 transition-colors" size={16} />
              <input 
                placeholder="Search scene shots..."
                value={atlasSearchQuery}
                onChange={(e) => setAtlasSearchQuery(e.target.value)}
                className="w-full h-11 bg-slate-900 border border-white/5 rounded-2xl pl-12 pr-10 text-[11px] font-black uppercase tracking-widest text-slate-200 placeholder:text-slate-700 outline-none focus:border-cyan-500/30 transition-all"
              />
            </div>

            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`
                h-11 px-6 rounded-2xl flex items-center gap-3 transition-all border
                ${isFilterOpen 
                  ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                  : 'bg-slate-900 border-white/5 text-slate-400 hover:text-slate-100'}
              `}
            >
              <Filter size={16} />
              <span className="text-[10px] font-black uppercase tracking-widest">Filter</span>
            </button>
          </div>
        </div>

        {/* ── Collapsible Drawer ── */}
        <div className={`
          overflow-hidden transition-all duration-700 ease-in-out
          ${isFilterOpen ? 'max-h-[320px] opacity-100 py-6 border-t border-white/5 mt-4' : 'max-h-0 opacity-0'}
        `}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {CATEGORIES.map((cat) => (
              <div key={cat.id} className="space-y-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <cat.icon size={14} />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">{cat.label}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {cat.options.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => handleFilterClick(opt)}
                      className={`
                        px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all
                        ${activeAtlasFilters.includes(opt) 
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-400' 
                          : 'bg-slate-900/50 border-white/5 text-slate-600 hover:border-slate-700'}
                      `}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* ── Grid Surface ── */}
      <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 pb-20">
          {filteredShots.map((shot) => (
            <StoryboardCard 
              key={shot.id} 
              shot={shot} 
              onSelect={() => addPanelToTimeline(shot)}
            />
          ))}
        </div>
        
        {filteredShots.length === 0 && (
          <div className="h-64 flex flex-col items-center justify-center text-slate-800/40 font-black p-12 text-center uppercase tracking-[0.5em]">
            <Search size={64} strokeWidth={0.5} className="mb-6 opacity-20" />
            <h3 className="text-lg text-slate-400">No Shots Linked to this Scene</h3>
            <p className="text-[10px] mt-2 text-slate-600 tracking-widest italic">Add shots from the Media Pool or Script mode to populate the storyboard.</p>
          </div>
        )}
      </div>
    </div>
  );
};
