import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import { SHOT_ATLAS } from '../data/AtlasManifest';
import { StoryboardCard } from './StoryboardCard';

const CATEGORIES = ['All', 'Size', 'Framing', 'Angle', 'Movement', 'Advanced'];

export const AtlasGrid: React.FC = () => {
  const {
    selectedAtlasId, setSelectedAtlasId,
    atlasSearchQuery, setAtlasSearchQuery,
    atlasCategory, setAtlasCategory,
  } = useStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredAtlas = useMemo(() => {
    return SHOT_ATLAS.filter(item => {
      const matchesSearch =
        item.label.toLowerCase().includes(atlasSearchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(atlasSearchQuery.toLowerCase());
      const matchesCategory = atlasCategory === 'All' || item.category === atlasCategory;
      return matchesSearch && matchesCategory;
    });
  }, [atlasSearchQuery, atlasCategory]);

  return (
    <div className="flex-1 flex flex-col h-full bg-black overflow-hidden relative">
      {/* ── Top Bar ── */}
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-12 bg-slate-950/20 backdrop-blur-3xl shrink-0 z-20">
        <div className="flex items-center gap-4 flex-1 max-w-3xl">

          {/* Category Dropdown trigger + Search input — unified pill */}
          <div className="relative flex-1 group flex items-center bg-slate-1000/50 border border-white/5 rounded-3xl focus-within:border-cyan-500/30 focus-within:ring-[12px] focus-within:ring-cyan-500/5 transition-all overflow-visible">

            {/* ── Dropdown Trigger ── */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(prev => !prev)}
                className="flex items-center gap-1.5 pl-5 pr-3 py-4 text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 hover:text-cyan-400 transition-colors whitespace-nowrap border-r border-white/5"
              >
                <span>{atlasCategory}</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform duration-300 ${dropdownOpen ? 'rotate-180 text-cyan-400' : ''}`}
                />
              </button>

              {/* Dropdown menu */}
              {dropdownOpen && (
                <div className="absolute top-[calc(100%+8px)] left-0 w-44 bg-slate-950 border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      onClick={() => { setAtlasCategory(cat); setDropdownOpen(false); }}
                      className={`w-full flex items-center justify-between px-4 py-2.5 text-[10px] font-black uppercase tracking-widest transition-colors ${
                        atlasCategory === cat
                          ? 'text-cyan-400 bg-cyan-500/5'
                          : 'text-slate-500 hover:text-slate-200 hover:bg-white/[0.03]'
                      }`}
                    >
                      {cat}
                      {atlasCategory === cat && <Check size={10} className="text-cyan-400" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Icon */}
            <Search size={16} className="ml-4 text-slate-600 group-focus-within:text-cyan-400 transition-colors shrink-0" />

            {/* Text Input */}
            <input
              type="text"
              placeholder="Search Shot Atlas..."
              value={atlasSearchQuery}
              onChange={(e) => setAtlasSearchQuery(e.target.value)}
              className="flex-1 bg-transparent py-4 pl-3 pr-6 text-sm text-slate-200 outline-none font-bold placeholder:text-slate-800"
            />
          </div>
        </div>

        {/* Record count */}
        <div className="flex items-center gap-10 ml-12">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.3em] italic mb-1">Foundry Database Mode</span>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-tighter">
              {filteredAtlas.length} <span className="text-slate-800 inline-block px-1">/</span> {SHOT_ATLAS.length} Active Records
            </span>
          </div>
        </div>
      </div>

      {/* ── Grid ── */}
      <div className="flex-1 overflow-y-auto px-12 py-16 custom-scrollbar scroll-smooth relative z-10 bg-[radial-gradient(circle_at_top_right,rgba(6,182,212,0.03)_0%,transparent_50%)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-12 max-w-[2400px] mx-auto">
          {filteredAtlas.map((entry) => (
            <div
              key={entry.id}
              onClick={() => setSelectedAtlasId(entry.id)}
              className={`transition-all duration-500 ${
                selectedAtlasId === entry.id
                ? 'scale-[1.03] ring-1 ring-cyan-500/40 ring-offset-[16px] ring-offset-black rounded-[50px] shadow-[0_0_100px_rgba(6,182,212,0.15)]'
                : 'hover:scale-[1.02]'
              }`}
            >
              <StoryboardCard entry={entry} />
            </div>
          ))}
        </div>

        {filteredAtlas.length === 0 && (
          <div className="h-[60vh] flex flex-col items-center justify-center text-slate-800 text-center gap-10 opacity-20">
            <div className="w-32 h-32 rounded-full border-2 border-slate-950 flex items-center justify-center">
              <Search size={48} strokeWidth={1} />
            </div>
            <div className="space-y-2">
              <p className="text-[12px] font-black uppercase tracking-[0.4em]">Zero Contextual Hits</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-700">Refine keywords or clear active category filters</p>
            </div>
          </div>
        )}

        <div className="h-32" />
      </div>

      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/10 z-30" />
    </div>
  );
};
