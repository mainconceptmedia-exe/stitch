import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Image, Film, FileText, Search, Info, Grid, Box, History, Star, Folder } from 'lucide-react';

type Category = 'all' | 'scenes' | 'characters' | 'references' | 'starred';

export const MasterLibrary: React.FC = () => {
  const { clips, selectedClipId, setSelectedClipId, setRightPanelVisible } = useStore();
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const filteredClips = useMemo(() => {
    return clips.filter(clip => {
      const matchesSearch = clip.note?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           clip.shotName?.toLowerCase().includes(searchQuery.toLowerCase());
      
      if (!matchesSearch) return false;
      if (activeCategory === 'all') return true;
      if (activeCategory === 'scenes') return clip.isVisualBeat === false || !clip.isVisualBeat;
      if (activeCategory === 'characters') return clip.beatType === 'character';
      if (activeCategory === 'references') return clip.type === 'image' && clip.isVisualBeat;
      return true;
    });
  }, [clips, activeCategory, searchQuery]);

  const categories = [
    { id: 'all', label: 'All Assets', icon: Grid },
    { id: 'scenes', label: 'Scene Outputs', icon: Box },
    { id: 'characters', label: 'Character Poses', icon: History },
    { id: 'references', label: 'Reference Boards', icon: Folder },
    { id: 'starred', label: 'Favorites', icon: Star },
  ] as const;

  return (
    <div className="flex-1 flex bg-slate-1000 overflow-hidden">
      {/* Explorer Sidebar */}
      <div className="w-64 shrink-0 border-r border-white/5 bg-slate-1000 flex flex-col p-6 gap-8">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] px-2">Explorer</span>
          <div className="space-y-1 mt-4">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 group ${
                  activeCategory === cat.id 
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                }`}
              >
                <cat.icon size={16} className={activeCategory === cat.id ? 'text-cyan-400' : 'text-slate-600 group-hover:text-slate-400'} />
                <span className="text-xs font-bold font-outfit tracking-tight">{cat.label}</span>
                {activeCategory === cat.id && (
                   <div className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-glow-cyan" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto p-6 bg-white/5 rounded-3xl border border-white/5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-[10px] font-black text-white uppercase tracking-widest font-outfit">Sync Status</span>
          </div>
          <p className="text-[10px] text-slate-500 font-outfit leading-relaxed">
            All production assets are mirrored to Supabase cloud storage.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified Search Header */}
        <div className="h-20 shrink-0 border-b border-white/5 flex items-center px-10 gap-10 bg-slate-950/40 backdrop-blur-md">
          <div className="flex flex-col shrink-0">
            <h1 className="text-lg font-black text-white tracking-widest uppercase font-outfit">
              {categories.find(c => c.id === activeCategory)?.label}
            </h1>
            <span className="text-[10px] text-cyan-900 font-mono tracking-tighter uppercase font-bold">{filteredClips.length} OBJECTS IDENTIFIED</span>
          </div>

          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
            <input 
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Query master pool..."
              className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-6 py-3 text-sm text-slate-200 outline-none focus:border-cyan-500/50 transition-all font-outfit"
            />
          </div>
        </div>

        {/* Grid Area */}
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-10">
            {filteredClips.map((clip) => (
              <div 
                key={clip.id}
                onClick={() => {
                  setSelectedClipId(clip.id);
                  setRightPanelVisible(true);
                }}
                className={`group relative flex flex-col gap-4 cursor-pointer transition-all duration-500 ${
                  selectedClipId === clip.id ? 'scale-[1.02]' : 'hover:scale-[1.01]'
                }`}
              >
                {/* Thumbnail Container (16:9) */}
                <div className={`aspect-video relative rounded-[28px] overflow-hidden bg-slate-900 border-2 transition-all duration-500 shadow-3xl ${
                  selectedClipId === clip.id ? 'border-cyan-500 ring-8 ring-cyan-500/10' : 'border-white/5 group-hover:border-white/20'
                }`}>
                  {clip.url ? (
                    <img src={clip.url} alt={clip.note} className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-800">
                      <span className="text-slate-600 font-mono text-[10px] uppercase">No Proxy</span>
                    </div>
                  )}

                  {/* Corner Type Badge */}
                  <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl">
                    {clip.type === 'image' && <Image size={12} className="text-cyan-400" />}
                    {clip.type === 'video' && <Film size={12} className="text-purple-400" />}
                    {clip.type === 'beat' && <FileText size={12} className="text-amber-400" />}
                    <span className="text-[10px] font-black tracking-widest text-white uppercase font-outfit">
                      {clip.type === 'image' ? 'IMG' : clip.type === 'video' ? 'CLIP' : 'BEAT'}
                    </span>
                  </div>

                  {/* Action Overlay */}
                  <div className="absolute inset-0 bg-cyan-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-all duration-500 shadow-well">
                       <Info size={20} className="text-cyan-400" />
                     </div>
                  </div>
                </div>

                {/* Asset Metadata */}
                <div className="px-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest font-outfit">
                      #{clip.id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-[9px] font-mono text-cyan-900 font-bold">LUCID_ENG // V1</span>
                  </div>
                  <div className="text-sm font-bold text-slate-200 truncate group-hover:text-cyan-400 transition-colors uppercase tracking-tight font-outfit">
                    {clip.shotName || `Asset_${clip.id.slice(-4)}`}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium truncate mt-1 italic font-outfit leading-relaxed">
                    {clip.note || 'No cinematic intent specified...'}
                  </div>
                </div>
              </div>
            ))}

            {filteredClips.length === 0 && (
              <div className="col-span-full h-96 flex flex-col items-center justify-center border-2 border-dashed border-white/5 rounded-[40px] opacity-40 bg-white/[0.02]">
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                  <Search size={32} className="text-slate-500" />
                </div>
                <p className="text-slate-300 font-black text-sm uppercase tracking-[0.3em] font-outfit">Null Sector Identified</p>
                <p className="text-slate-600 text-[10px] mt-2 uppercase tracking-widest font-bold">Refine your query or generate new assets</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
