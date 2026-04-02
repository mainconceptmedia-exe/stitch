import React, { useMemo } from 'react';
import { Reorder } from 'framer-motion';
import { Trash2, Clock, Film } from 'lucide-react';
import { useStore, TimelineShot } from '../store/useStore';

// ─── Single Timeline Shot Card ─────────────────────────────────────────────────

interface ShotCardProps {
  shot: TimelineShot;
  index: number;
  sceneId: string;
}

const ShotCard: React.FC<ShotCardProps> = ({ shot, index, sceneId }) => {
  const { removeFromTimeline, updateTimelineDuration, setActiveScene, setMode } = useStore();

  const handleDeepLink = () => {
    setActiveScene(sceneId);
    setMode('shot-designer');
  };

  return (
    <Reorder.Item
      key={shot.shotId}
      value={shot}
      onDoubleClick={handleDeepLink}
      className="flex-shrink-0 w-36 rounded-xl border border-slate-700 bg-slate-900 overflow-hidden
        cursor-grab active:cursor-grabbing hover:border-cyan-700/60 transition-all group"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-slate-800 flex items-center justify-center">
        {shot.url ? (
          <img src={shot.url} alt={`Shot ${index + 1}`} className="w-full h-full object-cover" />
        ) : (
          <Film size={18} className="text-slate-600" />
        )}

        {/* Shot number badge */}
        <div className="absolute top-1 left-1 bg-black/70 text-cyan-400 text-sm font-bold
          px-1.5 py-0.5 rounded">
          #{index + 1}
        </div>

        {/* Remove button */}
        <button
          onClick={() => removeFromTimeline(sceneId, shot.shotId)}
          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 bg-black/70
            text-red-400 hover:text-red-300 p-1 rounded transition-all"
        >
          <Trash2 size={12} />
        </button>
      </div>

      {/* Duration editor */}
      <div className="flex items-center gap-2 px-3 py-2 border-t border-slate-800">
        <Clock size={12} className="text-slate-400 shrink-0" />
        <input
          type="number"
          min={1}
          max={60}
          value={shot.duration}
          onChange={(e) =>
            updateTimelineDuration(sceneId, shot.shotId, Number(e.target.value))
          }
          onClick={(e) => e.stopPropagation()}
          className="w-12 bg-transparent text-base font-bold text-slate-100 outline-none
            text-center border-b border-slate-700 focus:border-cyan-600"
        />
        <span className="text-base font-bold text-slate-400">s</span>
      </div>
    </Reorder.Item>
  );
};

// ─── Timeline ─────────────────────────────────────────────────────────────────

export const Timeline: React.FC = () => {
  const { scenes, activeSceneId, reorderTimeline, currentMode } = useStore();

  const scene = useMemo(
    () => scenes.find((s) => s.id === activeSceneId),
    [scenes, activeSceneId],
  );

  const shots = scene?.timeline ?? [];

  const totalDuration = useMemo(
    () => shots.reduce((acc, s) => acc + s.duration, 0),
    [shots],
  );

  if (currentMode === 'master-library') {
    return (
      <div className="h-full flex items-center justify-center opacity-30">
        <p className="text-sm text-slate-200">Select a scene to view its timeline.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-black border-t border-slate-800">
      {/* Header row */}
      <div className="h-10 flex items-center px-4 gap-4 border-b border-slate-800 shrink-0 bg-slate-900/50">
        <span className="text-sm font-bold tracking-wide uppercase text-cyan-400">
          Timeline
        </span>
        {shots.length > 0 && (
          <span className="text-sm font-bold tracking-wide text-slate-200 ml-auto flex items-center gap-1.5">
            {shots.length} shot{shots.length !== 1 ? 's' : ''} &nbsp;·&nbsp;
            <Clock size={12} className="text-slate-400" />
            {totalDuration}s total
          </span>
        )}
      </div>

      {/* Shot strip */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden px-4 py-3 vault-scroll-x">
        {shots.length === 0 ? (
          <div className="h-full flex items-center justify-center opacity-25">
            <div className="flex flex-col items-center gap-3">
              <Film size={28} />
              <span className="text-sm font-bold tracking-wide uppercase">
                Add shots from the gallery
              </span>
            </div>
          </div>
        ) : (
          <Reorder.Group
            axis="x"
            values={shots}
            onReorder={(newOrder) => reorderTimeline(activeSceneId, newOrder)}
            className="flex gap-3 h-full"
          >
            {shots.map((shot, i) => (
              <ShotCard key={shot.shotId} shot={shot} index={i} sceneId={activeSceneId} />
            ))}
          </Reorder.Group>
        )}
      </div>
    </div>
  );
};
