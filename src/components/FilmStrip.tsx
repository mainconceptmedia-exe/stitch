import React from 'react';
import { Trash2, Clock, ChevronRight, Play, Film, MoveHorizontal } from 'lucide-react';
import { TimelineShot } from '../store/useStore';

interface StoryboardCardProps {
  shot: TimelineShot;
  index: number;
  onRemove: () => void;
  onUpdateDuration: (duration: number) => void;
}

const StoryboardCard: React.FC<StoryboardCardProps> = ({ shot, index, onRemove, onUpdateDuration }) => {
  return (
    <div className="relative group shrink-0 w-80 h-full bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl hover:border-cyan-500/40 transition-all duration-300">
      {/* Index Label */}
      <div className="absolute top-3 left-3 px-2 py-0.5 bg-black/80 backdrop-blur rounded-md border border-slate-700/50 z-20">
        <span className="text-[10px] font-black tracking-widest text-cyan-500 font-outfit uppercase">
          SHOT {index + 1}
        </span>
      </div>

      {/* Frame */}
      <div className="relative aspect-video bg-black overflow-hidden border-b border-slate-800">
        {/* Cinematic Crop lines */}
        <div className="absolute top-0 w-full h-2 bg-black/40 z-10" />
        <div className="absolute bottom-0 w-full h-2 bg-black/40 z-10" />
        
        <img 
          src={shot.url} 
          alt="Storyboard frame" 
          className="w-full h-full object-cover grayscale-[0.2] contrast-125" 
        />

        {/* Play Overlay on Hover */}
        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300 backdrop-blur-[2px]">
           <button className="w-12 h-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur hover:bg-white/20 hover:scale-110 transition-all">
             <Play size={20} className="fill-white" />
           </button>
        </div>
      </div>

      {/* Details */}
      <div className="flex-1 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-2">
             <Clock size={12} className="text-slate-500" />
             <input 
               type="number"
               value={shot.duration}
               onChange={(e) => onUpdateDuration(Number(e.target.value))}
               className="w-10 bg-transparent text-[11px] font-black text-slate-300 border-none p-0 focus:ring-0 font-mono"
             />
             <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest font-outfit">SECONDS</span>
           </div>
           
           <button 
             onClick={onRemove}
             className="p-1.5 text-slate-600 hover:text-red-500 transition-colors"
           >
             <Trash2 size={14} />
           </button>
        </div>

        <p className="text-[10px] text-slate-400 font-outfit leading-relaxed line-clamp-3 italic">
          "{shot.note}"
        </p>

        <div className="mt-auto flex items-center gap-2 pt-2 border-t border-slate-800/50">
           <div className="w-1.5 h-1.5 rounded-full bg-cyan-900" />
           <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.2em] font-outfit">
             TRANSITION: {shot.transition?.toUpperCase() || 'CUT'}
           </span>
        </div>
      </div>
    </div>
  );
};

interface FilmStripProps {
  shots: TimelineShot[];
  onRemove: (shotId: string) => void;
  onUpdateDuration: (shotId: string, duration: number) => void;
}

export const FilmStrip: React.FC<FilmStripProps> = ({ shots, onRemove, onUpdateDuration }) => {
  return (
    <div className="flex gap-8 px-12 py-8 items-stretch h-[450px]">
      {shots.map((shot, index) => (
        <React.Fragment key={shot.shotId}>
          <StoryboardCard 
            shot={shot} 
            index={index} 
            onRemove={() => onRemove(shot.shotId)}
            onUpdateDuration={(d) => onUpdateDuration(shot.shotId, d)}
          />
          
          {index < shots.length - 1 && (
            <div className="flex flex-col items-center justify-center gap-3 self-center opacity-30 hover:opacity-100 transition-opacity">
               <div className="h-[2px] w-8 bg-slate-800" />
               <div className="w-8 h-8 rounded-full border-2 border-slate-800 flex items-center justify-center">
                  <MoveHorizontal size={14} className="text-slate-600" />
               </div>
               <div className="h-[2px] w-8 bg-slate-800" />
            </div>
          )}
        </React.Fragment>
      ))}

      {/* Add New Shot Placeholder */}
      <div className="flex-shrink-0 w-80 h-full border-2 border-dashed border-slate-800/30 rounded-2xl flex flex-col items-center justify-center gap-4 group hover:border-slate-700/50 transition-all">
         <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-slate-700 group-hover:text-slate-400 transition-colors">
            <Film size={24} />
         </div>
         <p className="text-[10px] font-black tracking-widest text-slate-600 uppercase font-outfit">
           Drop clip here to sequence
         </p>
      </div>
    </div>
  );
};
