import React from 'react';
import { useStore } from '../store/useStore';
import { X, Calendar, Hash, Type, Trash2, Send, ExternalLink } from 'lucide-react';

export const AssetInfoPanel: React.FC = () => {
  const { selectedClipId, setSelectedClipId, clips, updateClip } = useStore();
  const clip = clips.find(c => c.id === selectedClipId);

  if (!clip) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-600 p-8 text-center italic">
         <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-800 mb-4 flex items-center justify-center opacity-40">
           <Hash size={24} />
         </div>
         <p className="text-sm">Select an asset to view metadata and options</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-900">
      {/* Header */}
      <div className="h-14 border-b border-slate-800 flex items-center px-4 justify-between bg-slate-900/60 shrink-0">
        <h2 className="text-xs uppercase tracking-[0.2em] font-black text-slate-400">Asset Data</h2>
        <button 
          onClick={() => setSelectedClipId(null)}
          className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
        {/* Preview Container */}
        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 relative shadow-2xl group">
          {clip.url ? (
             <img src={clip.url} className="w-full h-full object-cover" />
          ) : (
             <div className="w-full h-full flex items-center justify-center text-slate-700 bg-slate-900 font-mono text-xs">
               NO PREVIEW
             </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
             <button className="text-[10px] bg-white/10 backdrop-blur px-3 py-1.5 rounded-lg border border-white/10 text-white font-bold hover:bg-white/20 transition-colors flex items-center gap-2">
               Full Screen <ExternalLink size={10} />
             </button>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 gap-4">
          <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800/50">
            <div className="flex items-center gap-2 text-cyan-400 mb-2">
              <Type size={12} />
              <span className="text-[10px] uppercase font-black tracking-widest">Director Note</span>
            </div>
            <textarea 
              value={clip.note}
              onChange={(e) => updateClip(clip.id, { note: e.target.value })}
              className="w-full bg-transparent text-sm text-slate-300 font-medium resize-none outline-none custom-scrollbar min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
             <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800/50">
               <div className="flex items-center gap-2 mb-1">
                 <Hash size={10} className="text-cyan-400" />
                 <span className="text-[10px] uppercase font-black tracking-widest text-white">Seed Registry</span>
               </div>
               <div className="text-xs text-slate-300 font-mono">{clip.seed}</div>
             </div>
             <div className="bg-slate-800/40 p-3 rounded-xl border border-slate-800/50">
               <div className="flex items-center gap-2 text-slate-500 mb-1">
                 <Calendar size={10} />
                 <span className="text-[9px] uppercase font-bold tracking-wider">Created</span>
               </div>
               <div className="text-xs text-slate-300">{new Date(clip.timestamp).toLocaleDateString()}</div>
             </div>
          </div>
          
          <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800/50">
            <div className="flex items-center gap-2 text-purple-400 mb-2">
              <span className="text-[10px] uppercase font-black tracking-widest">Type Information</span>
            </div>
            <div className="flex items-center gap-2">
               <span className="px-2 py-1 bg-slate-900 rounded text-[10px] font-bold text-slate-300 border border-slate-700 uppercase">
                 {clip.type}
               </span>
               {clip.isVisualBeat && (
                 <span className="px-2 py-1 bg-amber-900/40 rounded text-[10px] font-bold text-amber-300 border border-amber-800/50 uppercase">
                   Visual Beat
                 </span>
               )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
           <button className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2">
             Send to Timeline <Send size={14} />
           </button>
           <button 
             className="w-full py-3 bg-slate-800 hover:bg-red-900/20 hover:text-red-400 rounded-xl text-xs font-bold text-slate-400 border border-slate-700/50 transition-all flex items-center justify-center gap-2"
           >
             <Trash2 size={14} /> Delete Permanently
           </button>
        </div>
      </div>
    </div>
  );
};
