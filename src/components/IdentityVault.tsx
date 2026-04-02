import React, { useState } from 'react';
import { Plus, Trash2, User, BookOpen } from 'lucide-react';
import { useStore } from '../store/useStore';

// ─── IdentityVault ─────────────────────────────────────────────────────────────

export const IdentityVault: React.FC = () => {
  const { identities, activeSceneId, addIdentity, removeIdentity, currentMode } =
    useStore();

  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  // Master Library shows all identities; otherwise filter to active scene
  const visible =
    currentMode === 'master-library'
      ? identities
      : identities.filter((i) => i.sceneId === activeSceneId);

  const handleAdd = () => {
    if (!name.trim()) return;
    addIdentity(name.trim(), desc.trim() || 'No description');
    setName('');
    setDesc('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-200">
      {/* Header */}
      <div className="h-10 border-b border-slate-800 flex items-center px-4 gap-2 shrink-0">
        <User size={13} className="text-violet-400" />
        <span className="text-[10px] font-bold uppercase tracking-widest font-black text-violet-400">
          {currentMode === 'master-library' ? 'All Characters' : 'Scene Characters'}
        </span>
        <span className="ml-auto text-[10px] text-slate-600">{visible.length}</span>
      </div>

      {/* Identity List */}
      <div className="flex-1 overflow-y-auto py-2 vault-scroll px-3 space-y-2">
        {visible.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 opacity-30 gap-2">
            <BookOpen size={24} />
            <p className="text-[10px] text-center">No characters in this scene</p>
          </div>
        )}
        {visible.map((identity) => (
          <div
            key={identity.seed}
            className="group flex items-center gap-3 bg-slate-900/70 border border-slate-800
              rounded-lg px-3 py-2.5 hover:border-violet-700/60 transition-all"
          >
            {/* Avatar circle */}
            <div className="w-8 h-8 rounded-full bg-violet-900/60 border border-violet-700/40
              flex items-center justify-center shrink-0">
              {identity.avatarUrl ? (
                <img
                  src={identity.avatarUrl}
                  alt={identity.id}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <User size={14} className="text-violet-400" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-100 truncate">{identity.id}</p>
              <p className="text-[10px] text-slate-200 truncate">{identity.description}</p>
              <p className="text-sm text-slate-700 font-mono mt-0.5">seed: {identity.seed}</p>
            </div>

            {/* Remove */}
            <button
              onClick={() => removeIdentity(identity.seed)}
              className="opacity-0 group-hover:opacity-100 p-1 text-slate-600
                hover:text-red-400 transition-all"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>

      {/* Add Identity Form */}
      {currentMode !== 'master-library' && (
        <div className="border-t border-slate-800 p-3 shrink-0 space-y-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Character name…"
            className="w-full bg-slate-800 text-sm text-slate-200 px-3 py-1.5 rounded-lg
              border border-slate-700 focus:border-violet-600 outline-none placeholder:text-slate-600"
          />
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Description (optional)…"
            className="w-full bg-slate-800 text-sm text-slate-200 px-3 py-1.5 rounded-lg
              border border-slate-700 focus:border-violet-600 outline-none placeholder:text-slate-600"
          />
          <button
            onClick={handleAdd}
            disabled={!name.trim()}
            className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-violet-700
              hover:bg-violet-600 disabled:opacity-30 disabled:cursor-not-allowed
              text-sm font-bold rounded-lg transition-colors"
          >
            <Plus size={13} />
            Add Character
          </button>
        </div>
      )}
    </div>
  );
};
