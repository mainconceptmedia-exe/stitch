import React, { useState, useMemo } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Trash2, User, RefreshCw, X } from 'lucide-react';

export const CharacterVault: React.FC = () => {
  const { identities, setMode, scenes, gallery, removeIdentity, addIdentity, updateIdentity } = useStore();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  // We can track the flipped state of each card by its seed
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});

  const toggleFlip = (seed: number) => {
    setFlippedCards(prev => ({ ...prev, [seed]: !prev[seed] }));
  };

  const handleAdd = () => {
    if (!name.trim()) return;
    addIdentity(name.trim(), desc.trim() || 'No description');
    setName('');
    setDesc('');
  };

  // Find scenes each character is active in
  const getCharacterScenes = (characterId: string, sceneId: string) => {
     // Wait, the identity has a sceneId attached?
     // identity: { id: string, seed: string, description: string, sceneId?: string, avatarUrl?: string }
     // The current model links identities per scene. If it's a global vault, maybe we aggregate all.
     return scenes.filter(s => s.id === sceneId);
  };
  
  // Actually, identities might be globally unique but assigned to a sceneId, or duplicated.
  // In the current `IdentityVault`, it adds an identity with a sceneId to the store.
  
  // Here we just display all identities globally.
  const visible = identities;

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 px-6 py-3 overflow-y-auto">
      <div className="flex items-center justify-between py-2 border-b border-slate-800 mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-sm font-black text-white tracking-widest uppercase shrink-0">CHARACTER VAULT</h1>
          <div className="h-4 w-[1px] bg-slate-800 hidden md:block"></div>
          <p className="text-slate-500 text-[10px] hidden lg:block uppercase tracking-tighter">Cast DNA & Scene Assignments</p>
        </div>
        
        <div className="flex gap-2">
           <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name…"
              className="bg-slate-900/50 text-xs text-slate-100 px-3 py-1.5 rounded-lg border border-slate-800 focus:border-violet-600 outline-none w-32"
            />
            <input
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="Description…"
              className="bg-slate-900/50 text-xs text-slate-100 px-3 py-1.5 rounded-lg border border-slate-800 focus:border-violet-600 outline-none w-48 md:w-64"
            />
            <button
              onClick={handleAdd}
              disabled={!name.trim()}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-violet-700 hover:bg-violet-600 disabled:opacity-50 text-white text-xs font-bold rounded-lg transition-colors"
            >
              <Plus size={14} /> Add Cast
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {visible.map((identity) => {
          const isFlipped = flippedCards[identity.seed];
          const assignedScenes = getCharacterScenes(identity.id, identity.sceneId || '');

          return (
            <div key={identity.seed} className="relative h-96 group perspective-1000">
              {/* Card Container for 3D Flip */}
              <div 
                className={`w-full h-full transition-transform duration-700 preserve-3d cursor-pointer ${isFlipped ? 'rotate-y-180' : ''}`}
                onClick={() => toggleFlip(identity.seed)}
              >
                {/* FRONT FACE */}
                <div className="absolute inset-0 backface-hidden bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center">
                  <div className="w-32 h-32 rounded-full mb-6 border-4 border-slate-800 bg-slate-800 flex items-center justify-center overflow-hidden shrink-0">
                    {identity.avatarUrl ? (
                      <img src={identity.avatarUrl} alt={identity.id} className="w-full h-full object-cover" />
                    ) : (
                      <User size={48} className="text-slate-600" />
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2 truncate w-full text-center">{identity.id}</h2>
                  <p className="text-sm text-slate-400 text-center line-clamp-3 mb-4">{identity.description}</p>
                  
                  <div className="mt-auto flex items-center gap-2 text-violet-400 text-sm font-bold bg-violet-900/20 px-3 py-1.5 rounded-full">
                     <RefreshCw size={14} /> Click to Flip
                  </div>
                  
                  {/* Delete Button (Front only) */}
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeIdentity(identity.seed); }}
                    className="absolute top-4 right-4 p-2 text-slate-600 hover:text-red-400 hover:bg-slate-800 rounded-full transition-colors"
                  >
                     <Trash2 size={16} />
                  </button>
                </div>

                {/* BACK FACE */}
                <div 
                  className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-800 border-2 border-slate-700 rounded-2xl p-4 flex flex-col items-start text-left overflow-y-auto custom-scroll"
                  onClick={(e) => e.stopPropagation()} // Stop flip when interacting
                >
                  <h3 className="text-lg font-bold text-violet-400 mb-3 border-b border-slate-700 pb-2 w-full flex justify-between items-center">
                    <span>{identity.id} DNA</span>
                    <button onClick={() => toggleFlip(identity.seed)} className="text-slate-500 hover:text-white"><X size={16} /></button>
                  </h3>
                  
                  <div className="flex flex-col gap-3 w-full mb-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Dreadlock Length</label>
                      <input 
                        type="text" value={identity.dreadlocks || ''}
                        onChange={e => updateIdentity(identity.seed, { dreadlocks: e.target.value })}
                        placeholder="e.g. Shoulder length"
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Bronze Hex Code</label>
                      <div className="flex gap-2">
                        <input 
                          type="color" value={identity.bronzeHex || '#CD7F32'}
                          onChange={e => updateIdentity(identity.seed, { bronzeHex: e.target.value })}
                          className="w-8 h-8 rounded border border-slate-700 cursor-pointer"
                        />
                        <input 
                          type="text" value={identity.bronzeHex || '#CD7F32'}
                          onChange={e => updateIdentity(identity.seed, { bronzeHex: e.target.value })}
                          className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-violet-500 uppercase font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Facial Details</label>
                      <input 
                        type="text" value={identity.facialDetails || ''}
                        onChange={e => updateIdentity(identity.seed, { facialDetails: e.target.value })}
                        placeholder="e.g. Sharp jawline, piercing blue eyes"
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-violet-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Clothing Style</label>
                      <textarea 
                        value={identity.clothing || ''}
                        onChange={e => updateIdentity(identity.seed, { clothing: e.target.value })}
                        placeholder="e.g. Cyberpunk leather jacket with neon trim"
                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-white outline-none focus:border-violet-500 resize-none h-16"
                      />
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      const prompt = `Character portrait of ${identity.id}. ${identity.description}. Dreadlocks: ${identity.dreadlocks || 'N/A'}. Color theme: ${identity.bronzeHex || '#CD7F32'}. Face: ${identity.facialDetails || 'N/A'}. Clothing: ${identity.clothing || 'N/A'}. Highly detailed, cinematic lighting, 8k resolution.`;
                      updateIdentity(identity.seed, { avatarUrl: `https://placehold.co/400x400/4c1d95/c4b5fd?text=${encodeURIComponent(identity.id + '\\nPortrait Regen')}` });
                    }}
                    className="w-full mt-auto bg-violet-600 hover:bg-violet-500 text-white font-bold py-2 rounded flex justify-center items-center gap-2 transition-colors mb-2 shrink-0"
                  >
                     <RefreshCw size={14} /> Regenerate Portrait
                  </button>

                  <div className="mt-2 w-full">
                     <h4 className="text-xs uppercase text-slate-500 font-bold mb-2">Assigned Scenes</h4>
                     {assignedScenes.length > 0 ? (
                        <div className="flex flex-col gap-2">
                           {assignedScenes.map(scene => (
                              <div key={scene.id} className="text-xs bg-slate-900 px-2 py-1.5 rounded text-slate-300 flex justify-between items-center border border-slate-700">
                                 <span className="truncate">{scene.name}</span>
                                 <span className="text-slate-500 text-[10px] ml-2 shrink-0">{scene.id.split('-')[0]}</span>
                              </div>
                           ))}
                        </div>
                     ) : (
                        <p className="text-xs text-slate-500 bg-slate-900 p-2 rounded text-center border border-slate-800">No scenes</p>
                     )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Required CSS for 3D flip card effect */}
      <style>{`
        .preserve-3d { transform-style: preserve-3d; }
        .perspective-1000 { perspective: 1000px; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
        .custom-scroll::-webkit-scrollbar { width: 4px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: rgba(139, 92, 246, 0.3); border-radius: 9999px; }
      `}</style>
    </div>
  );
};
