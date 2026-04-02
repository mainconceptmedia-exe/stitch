import React, { useState, useRef } from 'react';
import { Plus, Trash2, Check, Pencil, Layers, Lock, Unlock, ShieldCheck, Database } from 'lucide-react';
import { useStore, ProductionScene } from '../store/useStore';

export const SceneNavigator: React.FC = () => {
  const { scenes, activeSceneId, setActiveScene, addScene, deleteScene, renameScene, toggleSceneLock, identities } =
    useStore();

  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCreate = () => {
    const name = newName.trim() || `Scene ${scenes.length + 1}`;
    addScene(name);
    setNewName('');
  };

  const handleStartEdit = (scene: ProductionScene) => {
    if (scene.isLocked) return;
    setEditingId(scene.id);
    setEditingName(scene.name);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleFinishEdit = () => {
    if (editingId && editingName.trim()) {
      renameScene(editingId, editingName.trim());
    }
    setEditingId(null);
  };

  const handleDelete = (e: React.MouseEvent, scene: ProductionScene) => {
    e.stopPropagation();
    if (scenes.length <= 1 || scene.isLocked) return;
    deleteScene(scene.id);
  };

  const handleToggleLock = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    toggleSceneLock(id);
  };

  return (
    <div className="flex flex-col h-full bg-slate-1000 text-slate-400 font-outfit border-r border-slate-900 border-l border-slate-900">
      {/* ── Header ── */}
      <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-black/40">
        <div className="flex items-center gap-3">
          <Database size={14} className="text-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.4)]" />
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">
              Project manifest
            </span>
            <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">
              Sequence index v1.0
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 vault-scroll space-y-1">
        {scenes.map((scene) => {
          const isActive = scene.id === activeSceneId;
          const isEditing = scene.id === editingId;
          const isLocked = scene.isLocked;

          return (
            <div
              key={scene.id}
              onClick={() => setActiveScene(scene.id)}
              className={`
                group relative flex items-center gap-4 px-6 py-4 cursor-pointer transition-all duration-300
                ${isActive
                  ? 'bg-white/[0.03] text-white shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]'
                  : 'hover:bg-white/[0.01] hover:text-slate-200'}
              `}
            >
              {/* Active Marker */}
              {isActive && (
                <div className="absolute left-0 top-1 bottom-1 w-0.5 bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.8)]" />
              )}

              {/* Status Icon */}
              <div className={`transition-colors duration-300 ${isActive ? 'text-cyan-500' : 'text-slate-800 group-hover:text-slate-600'}`}>
                {isLocked ? <Lock size={12} strokeWidth={3} /> : <Layers size={12} />}
              </div>

              {/* Metadata */}
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <input
                    ref={inputRef}
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={handleFinishEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleFinishEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    className="w-full bg-slate-900 border border-cyan-500/30 text-white text-[11px] font-bold px-2 py-1 rounded outline-none focus:ring-1 focus:ring-cyan-500/50"
                  />
                ) : (
                  <div className="flex flex-col">
                    <span className={`text-[11px] font-black uppercase tracking-wider truncate mb-1 transition-all ${isActive ? 'translate-x-0.5' : ''}`}>
                      {scene.name}
                    </span>
                    <div className="flex gap-4 items-center">
                       <span className="text-[8px] font-black font-mono text-slate-700 uppercase tracking-widest flex items-center gap-1">
                          <ShieldCheck size={8} /> 
                          {identities.filter(i => i.sceneId === scene.id).length} casts
                       </span>
                       <span className="text-[8px] font-black font-mono text-slate-700 uppercase tracking-widest">
                          {scene.timeline?.reduce((acc, s) => acc + s.duration, 0) || 0}s duration
                       </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className={`flex items-center gap-3 transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'}`}>
                <button
                  onClick={(e) => handleToggleLock(e, scene.id)}
                  className={`p-1.5 rounded-lg border transition-all ${isLocked ? 'bg-amber-500/10 border-amber-500/20 text-amber-500 hover:bg-amber-500/20' : 'bg-slate-900 border-white/5 text-slate-500 hover:text-white'}`}
                >
                  {isLocked ? <Lock size={10} /> : <Unlock size={10} />}
                </button>
                
                {!isLocked && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleStartEdit(scene); }}
                      className="p-1.5 rounded-lg bg-slate-900 border border-white/5 text-slate-500 hover:text-white transition-all"
                    >
                      <Pencil size={10} />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, scene)}
                      disabled={scenes.length <= 1}
                      className="p-1.5 rounded-lg bg-slate-900 border border-white/5 text-slate-500 hover:text-red-400 hover:border-red-900/30 transition-all disabled:opacity-10 disabled:grayscale"
                    >
                      <Trash2 size={10} />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Footer: Rapid Creation ── */}
      <div className="p-6 bg-black/20 border-t border-white/5">
        <div className="flex gap-3">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="Add new scene ref..."
            className="flex-1 bg-slate-900 border border-white/5 text-[10px] font-bold text-slate-200 px-4 py-2.5 rounded-xl outline-none focus:border-cyan-500/30 placeholder:text-slate-800"
          />
          <button
            onClick={handleCreate}
            className="w-10 h-10 flex items-center justify-center bg-cyan-600 hover:bg-cyan-500 text-slate-950 rounded-xl transition-all shadow-lg active:scale-95"
          >
            <Plus size={16} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
};
