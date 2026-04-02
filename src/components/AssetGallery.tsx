import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Database, Play, Search, Filter, 
  Video, Image as ImageIcon, Music, Download,
  ExternalLink, Maximize2, Sparkles, FolderOpen
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Lightbox } from './common/Lightbox';
import { SHOT_ATLAS } from '../data/AtlasManifest';

export const AssetGallery: React.FC = () => {
  const { clips, selectedClipId, setSelectedClipId } = useStore();
  const [filterType, setFilterType] = React.useState<'all' | 'video' | 'image' | 'beat'>('all');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);

  const filteredClips = clips.filter(clip => {
    const matchesType = filterType === 'all' || clip.type === filterType;
    const matchesSearch = clip.note.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (clip.shotName?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    return matchesType && matchesSearch;
  });

  const selectedClip = clips.find(c => c.id === selectedClipId);

  return (
    <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden select-none">
      {/* ── Header ── */}
      <div className="p-8 pb-4 border-b border-white/5 flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-purple-500 font-bold tracking-widest text-xs uppercase leading-none mb-1">
            <FolderOpen size={14} />
            <span>Production Assets</span>
          </div>
          <h2 className="text-2xl font-black uppercase italic tracking-tighter text-slate-100 leading-none">
            Asset <span className="text-purple-500 whitespace-nowrap">Gallery</span>
          </h2>
        </div>

        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative group flex-1 lg:min-w-[300px]">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" size={16} />
             <input 
               value={searchQuery}
               onChange={(e) => setSearchQuery(e.target.value)}
               placeholder="Search assets..." 
               className="h-12 bg-slate-900 border border-white/10 rounded-full pl-12 pr-6 text-sm font-bold uppercase tracking-wide text-slate-200 placeholder:text-slate-700 outline-none focus:border-purple-500/30 w-full"
             />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900/50 border border-white/5 rounded-full">
            {[
              { id: 'all', icon: Database },
              { id: 'video', icon: Video },
              { id: 'image', icon: ImageIcon },
              { id: 'beat', icon: Music },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterType(t.id as any)}
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all
                  ${filterType === t.id ? 'bg-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-300'}
                `}
              >
                <t.icon size={16} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* ── Main Grid ── */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-6 h-fit">
            {filteredClips.map((clip) => (
              <motion.div
                key={clip.id}
                layoutId={clip.id}
                onClick={() => setSelectedClipId(clip.id)}
                whileHover={{ y: -4 }}
                className={`
                   group relative aspect-[16/9] rounded-3xl overflow-hidden cursor-pointer border-2 transition-all
                   ${selectedClipId === clip.id ? 'border-purple-500 shadow-[0_0_40px_rgba(168,85,247,0.2)]' : 'border-transparent bg-slate-900'}
                `}
              >
                <img 
                  src={clip.url} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" 
                  alt={clip.note}
                />
                
                {/* Overlay Metadata */}
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent transform translate-y-2 group-hover:translate-y-0 transition-transform">
                   <p className="text-sm font-bold text-white/90 uppercase tracking-wide truncate">{clip.note}</p>
                   <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-bold text-purple-400 uppercase tracking-wide bg-purple-500/10 px-1.5 py-0.5 rounded">
                         {clip.type}
                      </span>
                      <span className="text-sm font-bold text-slate-200 uppercase tracking-wide">
                         Seed_{clip.seed}
                      </span>
                   </div>
                </div>

                {/* Expand Trigger */}
                <button 
                  onClick={(e) => { e.stopPropagation(); setSelectedClipId(clip.id); setIsLightboxOpen(true); }}
                  className="absolute top-3 left-3 z-20 w-8 h-8 rounded-full bg-black/60 border border-white/10 text-white/50 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center hover:bg-purple-600 hover:text-white"
                >
                  <Maximize2 size={12} />
                </button>

                {/* Status Indicator */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                   <div className="bg-black/50 backdrop-blur-md p-1.5 rounded-full text-slate-300">
                      {clip.type === 'video' ? <Play size={10} fill="currentColor" /> : <ImageIcon size={10} />}
                   </div>
                </div>
              </motion.div>
            ))}

            {filteredClips.length === 0 && (
              <div className="col-span-full h-full min-h-[400px] flex flex-col items-center justify-center text-slate-800/30 font-black p-12 text-center uppercase tracking-[0.5em]">
                <Sparkles size={80} strokeWidth={0.5} className="mb-6 opacity-20" />
                <h3 className="text-xl">Vault Empty</h3>
                <p className="text-[10px] mt-4 tracking-widest text-slate-700 italic">Render shots in the storyboard to see them here</p>
              </div>
            )}
          </div>
        </div>

        {/* ── Asset Preview Panel (Side) ── */}
        <AnimatePresence>
          {selectedClip && (
            <motion.div
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              className="w-[400px] border-l border-white/5 bg-slate-1000/50 backdrop-blur-3xl p-8 flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/9] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl mb-8 group">
                 <img src={selectedClip.url} className="w-full h-full object-cover" alt="Preview" />
                 <div className="absolute inset-0 bg-purple-600/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button className="h-12 w-12 rounded-full bg-white text-purple-600 flex items-center justify-center shadow-2xl transform scale-90 group-hover:scale-100 transition-all">
                       <Play fill="currentColor" size={20} />
                    </button>
                 </div>
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
                 <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide mb-4 flex items-center gap-2">
                       <Sparkles size={14} className="text-purple-500" />
                       Asset Identity
                    </h3>
                    <p className="text-lg font-black text-slate-100 uppercase italic tracking-tight mb-2">
                       {selectedClip.note}
                    </p>
                    <div className="flex flex-wrap gap-2">
                       <span className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-bold uppercase text-slate-300 tracking-wide">
                          High_Fidelity_Render
                       </span>
                       <span className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs font-bold uppercase text-slate-300 tracking-wide">
                          Scene_{selectedClip.timestamp}
                       </span>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-900 rounded-3xl border border-white/5">
                       <p className="text-xs font-bold text-slate-400 uppercase mb-2">Resolution</p>
                       <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">4096 x 2304</p>
                    </div>
                    <div className="p-4 bg-slate-900 rounded-3xl border border-white/5">
                       <p className="text-xs font-bold text-slate-400 uppercase mb-2">Frames</p>
                       <p className="text-sm font-bold text-slate-200 uppercase tracking-wide">120 FPS</p>
                    </div>
                 </div>

                 <div className="space-y-4">
                    <button className="w-full h-14 bg-purple-600 rounded-[20px] flex items-center justify-center gap-3 text-white text-[10px] font-black uppercase tracking-[0.2em] hover:bg-purple-500 transition-all shadow-xl group">
                       <Download size={16} className="group-hover:-translate-y-1 transition-transform" />
                       Download Artifact
                    </button>
                    <div className="flex gap-4">
                       <button className="flex-1 h-12 bg-slate-900 border border-white/5 rounded-2xl flex items-center justify-center text-slate-400 hover:text-white transition-all">
                          <ExternalLink size={14} />
                       </button>
                       <button 
                         onClick={() => setIsLightboxOpen(true)}
                         className="flex-1 h-12 bg-slate-900 border border-white/5 rounded-2xl flex items-center justify-center text-slate-400 hover:text-purple-400 transition-all active:scale-95"
                       >
                          <Maximize2 size={14} />
                       </button>
                    </div>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Lightbox for Assets */}
        {selectedClip && (
          <Lightbox 
            isOpen={isLightboxOpen}
            onClose={() => setIsLightboxOpen(false)}
            mode="brainstorm"
            image={selectedClip.url}
            id={selectedClip.id}
            label={selectedClip.note || 'RE-RENDERED ASSET'}
            description={`Clip Generation Seed: ${selectedClip.seed} | Mode: High Fidelity`}
          />
        )}
      </div>

      {/* ── Selection Tray ── */}
      <div className="h-[90px] bg-slate-1000/80 border-t border-white/5 backdrop-blur-3xl px-10 flex items-center justify-between">
         <div className="flex items-center gap-6">
            <div className="h-10 w-10 rounded-[14px] bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
               <Video size={20} />
            </div>
            <div>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Asset Registry</p>
               <h4 className="text-base font-bold text-slate-200 uppercase tracking-wide italic">{clips.length} Files <span className="text-purple-500">Online</span></h4>
            </div>
         </div>

         <div className="flex items-center gap-4">
            <button 
              onClick={() => setSelectedClipId(null)}
              className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-slate-200 transition-colors"
            >
               Close Viewer
            </button>
         </div>
      </div>
    </div>
  );
};
