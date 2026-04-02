import React, { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, LayoutPanelTop, FileDown
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { SHOT_ATLAS, ShotAtlasEntry } from '../data/AtlasManifest';
import { StoryboardCard } from './StoryboardCard';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Atlas categories for filtering
const CATEGORIES = ['All', 'Size', 'Angle', 'Movement', 'Framing', 'Advanced'] as const;

const SortableSequenceItem = ({ item, idx, atlasEntry }: { item: any, idx: number, atlasEntry: ShotAtlasEntry }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.shotId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
  };

  return (
    <div 
      ref={setNodeRef}
      style={style}
      className={`min-w-[240px] max-w-[240px] relative group ${isDragging ? 'shadow-[0_0_30px_rgba(6,182,212,0.4)] scale-105 rounded-[12px]' : ''}`}
    >
      <div className="absolute -top-2 -right-2 z-10 w-6 h-6 rounded-lg bg-black border border-purple-500/30 flex items-center justify-center text-[10px] font-black text-purple-400 shadow-xl group-hover:scale-110 transition-transform">
        {idx + 1}
      </div>

      <StoryboardCard 
        shot={atlasEntry} 
        instanceId={item.shotId}
        dragHandleProps={{...attributes, ...listeners}}
      />
      
      <div className="mt-2 flex items-center justify-between px-1">
        <span className="text-[9px] font-black text-white/30 uppercase tracking-widest truncate max-w-[150px]">
          {atlasEntry.label}
        </span>
        <span className="text-[8px] font-bold text-purple-500/60">
          {item.duration}s
        </span>
      </div>
    </div>
  );
};

export const StoryboardTimeline: React.FC = () => {
  const { 
    activeSceneId, 
    scenes, 
    pushShotToActiveScene,
    atlasSearchQuery,
    setAtlasSearchQuery,
    reorderTimeline,
    directorNotes,
    settings,
  } = useStore();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);

  const activeScene = scenes.find(s => s.id === activeSceneId);
  const timeline = activeScene?.timeline || [];

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id && activeSceneId) {
      const oldIndex = timeline.findIndex(t => t.shotId === active.id);
      const newIndex = timeline.findIndex(t => t.shotId === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderTimeline(activeSceneId, arrayMove(timeline, oldIndex, newIndex));
      }
    }
  };

  // Filter shots based on category and search
  const filteredShots = useMemo(() => {
    return SHOT_ATLAS.filter(shot => {
      const matchesCategory = activeCategory === 'All' || shot.category === activeCategory;
      const matchesSearch = !atlasSearchQuery || 
        shot.label.toLowerCase().includes(atlasSearchQuery.toLowerCase()) ||
        shot.description.toLowerCase().includes(atlasSearchQuery.toLowerCase()) ||
        shot.shot_code.toLowerCase().includes(atlasSearchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, atlasSearchQuery]);

  // Group shots by category for display
  const groupedShots = useMemo(() => {
    if (activeCategory !== 'All') return { [activeCategory]: filteredShots };
    
    const groups: Record<string, ShotAtlasEntry[]> = {};
    filteredShots.forEach(shot => {
      if (!groups[shot.category]) groups[shot.category] = [];
      groups[shot.category].push(shot);
    });
    return groups;
  }, [filteredShots, activeCategory]);

  const handlePushShot = (shotId: string) => {
    if (activeScene?.isLocked) return;
    pushShotToActiveScene(shotId);
    setLastAddedId(shotId);
    setTimeout(() => setLastAddedId(null), 800);
  };

  // ── Production Packet Export ──
  const handleExportPacket = useCallback(() => {
    if (timeline.length === 0) return;

    const rows = timeline.map((item, idx) => {
      const entry = SHOT_ATLAS.find((a) => a.id === item.atlasId);
      const notes = directorNotes[item.shotId] ?? '';
      return `
        <tr>
          <td>${String(idx + 1).padStart(2, '0')}</td>
          <td style="width:280px;">
            <img src="${entry?.sketch_image || entry?.thumbnail || ''}" class="preview-img" />
          </td>
          <td>
            <div class="shot-info">
              <span class="shot-id">${entry?.id ?? 'GEN_ID'} &bull; ${item.duration}s</span>
              <div class="shot-label">${entry?.label ?? 'Unknown Shot'}</div>
              <div class="shot-desc">${entry?.description ?? ''}</div>
            </div>
          </td>
          <td style="width:300px;">
            <div class="notes-box">${notes || 'NO SPECIFIC DIRECTIVES PROVIDED'}</div>
          </td>
        </tr>
      `;
    }).join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Production Packet — ${activeScene?.name}</title>
        <style>
          *{box-sizing:border-box;-webkit-print-color-adjust:exact;}
          body{margin:0;background:#050505;color:#e2e8f0;font-family:system-ui,sans-serif;line-height:1.5;}
          .container{max-width:1100px;margin:0 auto;padding:60px 40px;}
          header{border-bottom:2px solid #1a1a1a;padding-bottom:40px;margin-bottom:40px;}
          .brand{color:#22d3ee;font-weight:900;text-transform:uppercase;letter-spacing:0.3em;font-size:10px;margin-bottom:12px;}
          h1{font-size:56px;font-weight:900;text-transform:uppercase;letter-spacing:-0.04em;color:#fff;margin:0;line-height:0.9;}
          .scene-meta{display:flex;gap:32px;margin-top:24px;}
          .meta-item{display:flex;flex-direction:column;gap:4px;}
          .meta-label{font-size:9px;font-weight:900;color:#4a5568;text-transform:uppercase;letter-spacing:0.15em;}
          .meta-value{font-size:14px;font-weight:700;color:#cbd5e0;text-transform:uppercase;}
          
          table{width:100%;border-collapse:separate;border-spacing:0 24px;margin-top:-24px;}
          tr{background:rgba(255,255,255,0.02);border-radius:16px;}
          td{padding:24px;border-top:1px solid rgba(255,255,255,0.05);border-bottom:1px solid rgba(255,255,255,0.05);}
          td:first-child{border-left:1px solid rgba(255,255,255,0.05);border-top-left-radius:16px;border-bottom-left-radius:16px;color:#4a5568;font-weight:900;width:60px;text-align:center;}
          td:last-child{border-right:1px solid rgba(255,255,255,0.05);border-top-right-radius:16px;border-bottom-right-radius:16px;}
          
          .preview-img{width:240px;aspect-ratio:16/9;object-fit:cover;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,0.5);display:block;}
          .shot-info{display:flex;flex-direction:column;gap:8px;}
          .shot-label{font-size:20px;font-weight:900;color:#fff;text-transform:uppercase;letter-spacing:-0.02em;font-style:italic;}
          .shot-id{display:inline-block;padding:3px 10px;background:rgba(34,211,238,0.1);border:1px solid rgba(34,211,238,0.2);border-radius:99px;color:#22d3ee;font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:0.1em;}
          .shot-desc{font-size:13px;color:#718096;max-width:300px;}
          .notes-box{background:rgba(255,255,255,0.03);border-radius:12px;padding:16px;font-size:13px;color:#cbd5e0;min-height:80px;border-left:3px solid #22d3ee;}
          
          @media print{
            body{background:#fff !important;color:#000 !important;}
            .container{padding:20px;}
            header{border-color:#eee;}
            h1,.shot-label{color:#000 !important;}
            tr{background:none !important;page-break-inside:avoid;}
            td{border:1px solid #eee !important;}
            .notes-box{background:#f8f8f8 !important;border-color:#000 !important;color:#333 !important;}
            .shot-id{background:#eee !important;color:#333 !important;border-color:#ddd !important;}
          }
        </style>
      </head>
      <body>
        <div class="container">
          <header>
            <div class="brand">${settings.llcName || 'STITCH_PRO_ENV'}</div>
            <h1>${activeScene?.name}</h1>
            <div class="scene-meta">
              <div class="meta-item">
                <span class="meta-label">Total Shots</span>
                <span class="meta-value">${timeline.length}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Est. Runtime</span>
                <span class="meta-value">${timeline.reduce((acc, curr) => acc + curr.duration, 0)}s</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Director</span>
                <span class="meta-value">${settings.directorName}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Timestamp</span>
                <span class="meta-value">${new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </header>
          
          <table>
            <tbody>
              ${rows}
            </tbody>
          </table>
        </div>
      </body>
      </html>
    `;

    const win = window.open('', '_blank', 'width=1000,height=700');
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 600);
  }, [timeline, activeScene, directorNotes, settings]);

  return (
    <div className="flex-1 flex flex-col bg-slate-950 overflow-hidden">
      {/* ── Sequence Tray (Active Shots) ── */}
      <AnimatePresence>
        {timeline.length > 0 && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-b border-purple-500/20 bg-purple-950/20 backdrop-blur-3xl overflow-hidden shrink-0"
          >
            <div className="px-8 py-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                  <h3 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.3em]">
                    Current Sequence <span className="text-white/20 ml-2">/</span> <span className="text-purple-300/60 ml-2">{activeScene?.name}</span>
                  </h3>
                </div>
                <div className="text-[9px] font-black text-purple-500/50 uppercase tracking-widest">
                  {timeline.length} {timeline.length === 1 ? 'Shot' : 'Shots'} in Scene
                </div>
              </div>
              
              <div className="flex items-center gap-6 overflow-x-auto pb-4 custom-scrollbar no-scrollbar-y">
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={timeline.map(t => t.shotId)} strategy={horizontalListSortingStrategy}>
                    {timeline.map((item, idx) => {
                      const atlasEntry = SHOT_ATLAS.find(a => a.id === item.atlasId);
                      if (!atlasEntry) return null;
                      
                      return (
                        <SortableSequenceItem 
                          key={item.shotId} 
                          item={item} 
                          idx={idx} 
                          atlasEntry={atlasEntry} 
                        />
                      );
                    })}
                  </SortableContext>
                </DndContext>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header Bar ── */}
      <header className="px-8 py-4 border-b border-white/5 bg-slate-950/80 backdrop-blur-3xl sticky top-0 z-40">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-cyan-500/80 uppercase tracking-[0.4em] text-[9px] font-black">
              <LayoutPanelTop size={12} />
              <span>Shot Atlas</span>
            </div>
            <h1 className="text-lg font-black tracking-tight text-slate-100 uppercase italic leading-none">
              {activeScene?.name} <span className="text-cyan-500 font-medium not-italic">Storyboard</span>
            </h1>
            <div className="h-4 w-px bg-white/5 mx-2" />
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/5 border border-cyan-500/10 text-[9px] font-black uppercase tracking-widest text-cyan-500/80">
              {filteredShots.length} Shots
            </div>
            {timeline.length > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/5 border border-purple-500/10 text-[9px] font-black uppercase tracking-widest text-purple-400/80">
                {timeline.length} In Sequence
              </div>
            )}
          </div>

          {/* Search + Export */}
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-cyan-400 transition-colors" size={14} />
              <input 
                value={atlasSearchQuery}
                onChange={(e) => setAtlasSearchQuery(e.target.value)}
                placeholder="Search shots..." 
                className="h-9 w-56 bg-slate-900/50 border border-white/5 rounded-full pl-9 pr-4 text-xs font-bold tracking-wide text-slate-300 placeholder:text-slate-700 outline-none focus:border-cyan-500/30 transition-all"
              />
            </div>
            <button
              onClick={handleExportPacket}
              disabled={timeline.length === 0}
              title={timeline.length === 0 ? 'Add shots to sequence first' : 'Export Production Packet'}
              className={`
                h-9 px-4 rounded-full flex items-center gap-2 text-[9px] font-black uppercase tracking-widest border transition-all
                ${timeline.length > 0
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20 hover:border-amber-400/50 shadow-[0_0_15px_rgba(245,158,11,0.1)] hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                  : 'bg-slate-900/50 border-white/5 text-slate-700 cursor-not-allowed'
                }
              `}
            >
              <FileDown size={13} />
              Export Packet
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`
                px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border
                ${activeCategory === cat 
                  ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]' 
                  : 'bg-slate-900/50 border-white/5 text-slate-600 hover:text-slate-400 hover:border-white/10'}
              `}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* ── Atlas Grid ── */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar pb-32">
        {Object.entries(groupedShots).map(([category, shots]) => (
          <div key={category} className="mb-10">
            {activeCategory === 'All' && (
              <div className="flex items-center gap-3 mb-5">
                <div className="w-1 h-4 bg-cyan-500 rounded-full" />
                <h2 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">
                  {category}
                </h2>
                <div className="h-px flex-1 bg-white/5" />
                <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest">
                  {shots.length} shots
                </span>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {shots.map((shot) => (
                  <motion.div
                    key={shot.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1,
                      boxShadow: lastAddedId === shot.id 
                        ? '0 0 30px rgba(6, 182, 212, 0.6)' 
                        : 'none'
                    }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                  >
                    <StoryboardCard 
                      shot={shot} 
                      onSelect={() => handlePushShot(shot.id)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ))}

        {filteredShots.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-slate-800/30 font-black p-20 text-center uppercase tracking-[0.5em]">
            <Search size={80} strokeWidth={0.5} className="mb-10 opacity-20" />
            <h3 className="text-xl">No Shots Found</h3>
            <p className="text-[10px] mt-4 tracking-widest text-slate-700 italic normal-case">
              Adjust your search or category filter
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
