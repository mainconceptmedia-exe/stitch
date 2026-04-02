import React, { useState } from 'react';
import { 
  ChevronDown, Hexagon, Maximize, User, Camera, Move, Zap, RotateCcw
} from 'lucide-react';
import { useStore } from '../store/useStore';

interface FilterCategory {
  id: string;
  label: string;
  icon: any;
  options: string[];
}

const CATEGORIES: FilterCategory[] = [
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
  },
  { 
    id: 'Advanced', 
    label: 'Style & Mechanism', 
    icon: Zap, 
    options: ['AV-VERTIGO', 'AV-CRANE', 'AV-SHAKE', 'AV-STEADI', 'AV-RACK'] 
  }
];

export const AtlasSidebar: React.FC = () => {
  const { activeAtlasFilters, toggleAtlasFilter, clearAtlasFilters } = useStore();
  const [expanded, setExpanded] = useState<string[]>(['Shot Size']);

  const toggleExpand = (id: string) => {
    setExpanded(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <aside className="w-80 h-full bg-slate-950 border-r border-slate-900 flex flex-col z-40 overflow-hidden">
      {/* Header */}
      <div className="p-8 border-b border-white/5">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
             <Hexagon size={18} className="text-cyan-500 fill-cyan-500/20" />
             <h2 className="text-xl font-black tracking-tighter text-slate-100 uppercase italic">Filter Atlas</h2>
          </div>
          {activeAtlasFilters.length > 0 && (
            <button 
              onClick={clearAtlasFilters}
              className="text-[10px] font-black text-slate-500 hover:text-cyan-500 transition-colors flex items-center gap-1.5 uppercase tracking-widest"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          )}
        </div>
        <p className="text-[10px] text-slate-600 font-bold uppercase tracking-[0.2em] leading-relaxed">
          Refining 53 Cinematic Archetypes
        </p>
      </div>

      {/* Accordions */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-2">
        {CATEGORIES.map((cat) => (
          <div key={cat.id} className="group">
            <button 
              onClick={() => toggleExpand(cat.id)}
              className={`
                w-full flex items-center justify-between p-4 rounded-[20px] transition-all duration-300
                ${expanded.includes(cat.id) ? 'bg-white/5 shadow-inner' : 'hover:bg-white/[0.02]'}
              `}
            >
              <div className="flex items-center gap-3">
                <cat.icon size={16} className={expanded.includes(cat.id) ? 'text-cyan-400' : 'text-slate-600'} />
                <span className={`text-[11px] font-black uppercase tracking-[0.15em] ${expanded.includes(cat.id) ? 'text-slate-200' : 'text-slate-500'}`}>
                  {cat.label}
                </span>
              </div>
              <ChevronDown 
                size={14} 
                className={`text-slate-700 transition-transform duration-500 ${expanded.includes(cat.id) ? 'rotate-180 text-cyan-500' : ''}`}
              />
            </button>

            {expanded.includes(cat.id) && (
              <div className="mt-2 grid grid-cols-2 gap-1.5 px-2 pb-4">
                {cat.options.map((opt) => {
                  const isActive = activeAtlasFilters.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => toggleAtlasFilter(opt)}
                      className={`
                        text-[9px] font-black uppercase tracking-widest px-3 py-2.5 rounded-xl border transition-all duration-300
                        ${isActive 
                          ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                          : 'bg-slate-900/40 border-white/5 text-slate-600 hover:border-slate-700 hover:text-slate-400'}
                      `}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats Footer */}
      <div className="p-6 bg-slate-1000/50 border-t border-white/5">
         <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest mb-1">Active Set</p>
              <p className="text-lg font-black text-slate-300 tabular-nums">0:00:42<span className="text-[10px] ml-1 text-slate-600 tracking-tighter uppercase font-bold">est. runtime</span></p>
            </div>
            <div className="text-right">
               <p className="text-[10px] text-slate-700 font-bold uppercase tracking-widest mb-1">Coverage</p>
               <p className="text-lg font-black text-cyan-500/80 tracking-tighter">84%</p>
            </div>
         </div>
      </div>
    </aside>
  );
};
