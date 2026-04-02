import React from 'react';
import { useStore } from '../store/useStore';
import { Clock, Image as ImageIcon } from 'lucide-react';

/**
 * Legacy component — shows scene-scoped gallery shots.
 * Kept for compatibility; primary gallery is now embedded in App.tsx.
 */
export const StoryboardStrip: React.FC = () => {
  const { gallery, activeSceneId } = useStore();

  const panels = gallery.filter((g) => g.sceneId === activeSceneId);

  return (
    <div className="h-40 bg-slate-900/80 border-t border-slate-800 flex items-center px-4 gap-4 overflow-x-auto vault-scroll shrink-0">
      {panels.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-200 opacity-50">
          <ImageIcon size={24} className="mb-2" />
          <span className="text-[10px] uppercase tracking-wider">No panels rendered yet</span>
        </div>
      ) : (
        panels.map((panel, index) => (
          <div
            key={`${panel.sceneId}-${panel.timestamp}`}
            className="h-32 w-56 bg-black rounded-lg border border-slate-700 overflow-hidden flex-shrink-0 group relative cursor-pointer hover:border-cyan-500/50 transition-all shadow-lg"
          >
            <img
              src={panel.url}
              alt={`Panel ${index + 1}`}
              className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end">
              <p className="text-sm text-white truncate font-medium">{panel.note}</p>
              <div className="flex items-center gap-1 mt-1">
                <Clock size={8} className="text-cyan-400" />
                <span className="text-[8px] text-slate-200">
                  {new Date(panel.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-[8px] text-slate-200 ml-auto">#{index + 1}</span>
              </div>
            </div>

            <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded text-[8px] font-bold text-cyan-400 border border-white/10 uppercase tracking-tighter">
              Shot {index + 1}
            </div>
          </div>
        ))
      )}
    </div>
  );
};
