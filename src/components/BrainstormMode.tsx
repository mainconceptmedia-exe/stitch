import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, GitBranch, Target, Brain, Trash2, Zap, RefreshCw, Maximize, CheckCircle2, ChevronRight
} from 'lucide-react';
import { useStore, BrainstormItem } from '../store/useStore';
import { SHOT_ATLAS, ShotAtlasEntry } from '../data/AtlasManifest';
import { CameraPreViz } from './CameraPreViz';
import { Lightbox } from './common/Lightbox';

// ─── Constants: Technique Config ───────────────────────────────────────────────

const TECHNIQUES = {
  divergent: {
    label: 'Divergent',
    description: 'Generates a high volume of variety and possibilities.',
    color: 'border-cyan-500',
    glow: 'shadow-[0_0_15px_rgba(6,182,212,0.3)]',
    icon: GitBranch
  },
  convergent: {
    label: 'Convergent',
    description: 'Refines and focuses multiple ideas into a single vision.',
    color: 'border-amber-500',
    glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]',
    icon: Target
  },
  lateral: {
    label: 'Lateral',
    description: 'Finds unexpected, "outside the box" creative pivots.',
    color: 'border-purple-500',
    glow: 'shadow-[0_0_15px_rgba(168,85,247,0.3)]',
    icon: Brain
  }
};

// ─── Semantic Suggestion Engine ─────────────────────────────────────────────────

interface SuggestionCategory {
  name: string;
  keywords: string[];
  ids: number[];
  logicMode: 'divergent' | 'convergent' | 'lateral';
  description: string;
}

const SUGGESTION_TABLE: SuggestionCategory[] = [
  {
    name: 'High Energy',
    keywords: ['action', 'chase', 'run', 'fight', 'fast', 'sprint', 'speed', 'crash', 'explode', 'rush', 'wild', 'kinetic'],
    ids: [29, 30, 44, 46],
    logicMode: 'divergent',
    description: 'Variety of movement',
  },
  {
    name: 'Intimate',
    keywords: ['love', 'secret', 'whisper', 'sad', 'cry', 'hug', 'tender', 'close', 'quiet', 'emotion', 'heartbreak', 'alone', 'personal'],
    ids: [1, 2, 3, 38],
    logicMode: 'convergent',
    description: 'Tight focus',
  },
  {
    name: 'Power',
    keywords: ['dominant', 'boss', 'god', 'fear', 'king', 'queen', 'authority', 'control', 'lair', 'command', 'ruler', 'throne', 'imposing', 'strength'],
    ids: [15, 17, 34, 53],
    logicMode: 'lateral',
    description: 'Low angles / Overhead',
  },
  {
    name: 'Vulnerability',
    keywords: ['small', 'lost', 'trapped', 'victim', 'weak', 'helpless', 'alone', 'fragile', 'scared', 'confused', 'overwhelmed', 'hopeless'],
    ids: [9, 14, 16, 18],
    logicMode: 'lateral',
    description: 'High angles / Tilted',
  },
  {
    name: 'Transition',
    keywords: ['next', 'switch', 'cut', 'move', 'change', 'shift', 'jump', 'transition', 'reveal', 'turn', 'swap', 'skip', 'happen'],
    ids: [29, 60, 58],
    logicMode: 'divergent',
    description: 'Reveals / Whips',
  },
];

interface SuggestionResult {
  category: SuggestionCategory;
  suggestedShots: ShotAtlasEntry[];
}

function analyzePrompt(input: string): SuggestionResult | null {
  const lower = input.toLowerCase();
  const words = lower.split(/\s+/);

  let bestMatch: { category: SuggestionCategory; score: number } | null = null;

  for (const cat of SUGGESTION_TABLE) {
    const score = cat.keywords.reduce((acc, kw) => {
      // Exact word match scores 2, partial match scores 1
      if (words.some(w => w === kw)) return acc + 2;
      if (lower.includes(kw)) return acc + 1;
      return acc;
    }, 0);

    if (score > 0 && (!bestMatch || score > bestMatch.score)) {
      bestMatch = { category: cat, score };
    }
  }

  if (!bestMatch) return null;

  const shots = bestMatch.category.ids
    .map(id => SHOT_ATLAS.find(s => s.id === String(id)))
    .filter(Boolean) as ShotAtlasEntry[];

  return { category: bestMatch.category, suggestedShots: shots };
}

// ─── Tag Extraction for Filter ──────────────────────────────────────────────────

const ALL_TAGS = Array.from(new Set(
  SHOT_ATLAS.flatMap(shot => {
    const intents = shot.technical.intent || [];
    if (Array.isArray(intents)) return intents;
    return intents.split('/').map((t: string) => t.trim());
  })
)).sort();

// ─── Main Component ─────────────────────────────────────────────────────────────

export const BrainstormMode: React.FC = () => {
  const { 
    activeSceneId, 
    pushShotToActiveScene,
    atlasSearchQuery,
    setAtlasSearchQuery,
    scenes,
    addBrainstormItem,
    deleteBrainstormItem,
    clearBrainstormItems
  } = useStore();

  const [activeTechnique, setActiveTechnique] = useState<BrainstormItem['technique']>('divergent');
  const [hoveredTechnique, setHoveredTechnique] = useState<keyof typeof TECHNIQUES | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [lastAddedId, setLastAddedId] = useState<string | null>(null);
  
  // Sandbox processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestion, setSuggestion] = useState<SuggestionResult | null>(null);
  const [highlightedAtlasId, setHighlightedAtlasId] = useState<string | null>(null);
  const [appliedIds, setAppliedIds] = useState<Set<string>>(new Set());

  // Refs for scrolling to highlighted cards in the Atlas grid
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const activeScene = scenes.find(s => s.id === activeSceneId);
  const timeline = activeScene?.timeline || [];
  const brainstormItems = activeScene?.brainstorming || [];

  // ── Logic: Overuse Detection ──
  const techniqueCounts = useMemo(() => {
    return brainstormItems.reduce((acc, item) => {
      acc[item.technique] = (acc[item.technique] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [brainstormItems]);

  const totalItems = brainstormItems.length;
  const isOverused = (tech: string) => {
    if (totalItems < 5) return false;
    return (techniqueCounts[tech] || 0) / totalItems > 0.6;
  };

  const filteredShots = SHOT_ATLAS.filter(shot => {
    const matchesSearch = shot.label.toLowerCase().includes(atlasSearchQuery.toLowerCase()) ||
                         shot.description.toLowerCase().includes(atlasSearchQuery.toLowerCase());
    
    const intents = shot.technical.intent || [];
    const intentArray = Array.isArray(intents) ? intents : intents.split('/').map((t: string) => t.trim());
    const matchesTag = !selectedTag || intentArray.includes(selectedTag);
    return matchesSearch && matchesTag;
  });

  // ── Handlers ──

  const handleAddIdea = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim() || activeScene?.isLocked || isProcessing) return;

    setIsProcessing(true);
    setSuggestion(null);
    setAppliedIds(new Set());

    // Capture input before clearing
    const captured = inputValue.trim();

    // Add the raw idea to brainstorm canvas
    addBrainstormItem(captured, activeTechnique, []);
    setInputValue('');

    // Simulate AI processing delay
    setTimeout(() => {
      const result = analyzePrompt(captured);
      setSuggestion(result);
      setIsProcessing(false);
    }, 900);
  };

  const handlePushShot = (shotId: string) => {
    if (activeScene?.isLocked) return;
    pushShotToActiveScene(shotId);
    setLastAddedId(shotId);
    setTimeout(() => setLastAddedId(null), 800);
  };

  // Scroll to and highlight a card in the atlas grid
  const handleScrollToCard = useCallback((shotId: string) => {
    setHighlightedAtlasId(shotId);
    const el = cardRefs.current.get(shotId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    // Auto-clear highlight after 3s
    setTimeout(() => setHighlightedAtlasId(prev => prev === shotId ? null : prev), 3000);
  }, []);

  // Apply all suggested shots to the active scene timeline
  const handleApplyToScene = () => {
    if (!suggestion || activeScene?.isLocked) return;
    suggestion.suggestedShots.forEach(shot => {
      pushShotToActiveScene(shot.id);
      setAppliedIds(prev => new Set([...prev, shot.id]));
    });
  };

  const headerSlot = document.getElementById('mode-header-slot');

  return (
    <div className="flex-1 flex bg-slate-950 overflow-hidden select-none font-outfit">
      
      {/* ── LEFT: Brainstorming Canvas (Utility Window) ── */}
      <div className="w-[420px] flex-none flex flex-col border-r border-white/5 relative bg-slate-950">
        
        {/* Technique Header */}
        <div className="p-8 border-b border-white/5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">
                {activeScene?.isLocked ? 'Production Locked' : 'Creative Engine'}
              </h2>
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">Idea Sandbox</h3>
            </div>
            <button 
              onClick={() => { clearBrainstormItems(); setSuggestion(null); }}
              disabled={activeScene?.isLocked}
              className="px-3 py-1 bg-red-500/10 border border-red-500/20 text-red-500 text-[9px] font-black uppercase rounded hover:bg-red-500/20 transition-all disabled:opacity-50 disabled:grayscale"
            >
              Reset Canvas
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex gap-4">
              {(Object.keys(TECHNIQUES) as Array<keyof typeof TECHNIQUES>).map(key => {
                const config = TECHNIQUES[key];
                const active = activeTechnique === key;
                const over = isOverused(key);
                return (
                  <button
                    key={key}
                    disabled={activeScene?.isLocked}
                    onMouseEnter={() => setHoveredTechnique(key)}
                    onMouseLeave={() => setHoveredTechnique(null)}
                    onClick={() => setActiveTechnique(key)}
                    className={`
                      flex-1 p-4 rounded-xl border-2 transition-all group overflow-hidden relative
                      ${active 
                        ? 'border-cyan-400 ring-2 ring-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.5)] bg-slate-900 opacity-100' 
                        : 'border-white/5 bg-slate-950 hover:bg-slate-900 opacity-50 hover:opacity-100 hover:border-white/10'} 
                      ${over && active ? 'overuse-signal' : ''} 
                      ${activeScene?.isLocked ? 'opacity-30 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <config.icon size={16} className={active ? 'text-cyan-400' : 'text-slate-600 transition-colors group-hover:text-slate-400'} />
                      <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-white' : 'text-slate-600 transition-colors group-hover:text-slate-400'}`}>
                        {config.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Tooltip Area */}
            <div className="h-4 flex items-center px-1">
              <AnimatePresence mode="wait">
                {(hoveredTechnique || activeTechnique) && (
                  <motion.div
                    key={hoveredTechnique || activeTechnique}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                    <p className="text-[10px] font-bold text-cyan-400/70 border-white/5 uppercase tracking-wider italic">
                      {TECHNIQUES[(hoveredTechnique || activeTechnique) as keyof typeof TECHNIQUES].description}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Idea Grid / Scroll */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {brainstormItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, x: -50 }}
                  className={`p-5 rounded-2xl bg-slate-900/40 border-l-4 ${TECHNIQUES[item.technique].color} relative group shadow-xl`}
                >
                  <button 
                    onClick={() => deleteBrainstormItem(item.id)}
                    disabled={activeScene?.isLocked}
                    className="absolute top-2 right-2 p-1.5 text-slate-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity disabled:hidden"
                  >
                    <Trash2 size={12} />
                  </button>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest px-2 py-0.5 border border-white/5 rounded-full">
                      {item.technique}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-200 leading-relaxed">{item.content}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* ── Director's Suggestion Result Panel ── */}
        <AnimatePresence mode="wait">
          {(isProcessing || suggestion) && (
            <motion.div
              key={isProcessing ? 'processing' : 'suggestion'}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="border-t border-white/5 bg-slate-900/60 backdrop-blur-xl"
            >
              {isProcessing ? (
                /* Processing Animation */
                <div className="p-6 flex flex-col items-center justify-center gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  {/* Loading bar */}
                  <div className="w-full h-0.5 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.8, ease: 'easeInOut' }}
                    />
                  </div>
                  <p className="text-[9px] font-black text-cyan-400/60 uppercase tracking-[0.3em]">Director Analyzing...</p>
                </div>
              ) : suggestion ? (
                /* Suggestion Result */
                <div className="p-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#FF00FF] animate-pulse" />
                    <span className="text-[9px] font-black text-[#FF00FF] uppercase tracking-[0.3em]">Director Suggestion</span>
                  </div>

                  {/* Suggestion Body */}
                  <div className="bg-black/40 border border-[#FF00FF]/20 rounded-xl p-4 space-y-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Based on your input, try:
                    </p>
                    
                    {/* Clickable ID Links */}
                    <div className="flex flex-wrap gap-2">
                      {suggestion.suggestedShots.map((shot, i) => (
                        <React.Fragment key={shot.id}>
                          <button
                            onClick={() => handleScrollToCard(shot.id)}
                            className={`
                              group/link flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all duration-200
                              ${highlightedAtlasId === shot.id
                                ? 'bg-[#FF00FF]/20 border-[#FF00FF] text-[#FF00FF] shadow-[0_0_12px_rgba(255,0,255,0.4)]'
                                : 'bg-slate-800/60 border-white/10 text-cyan-400 hover:border-cyan-400/60 hover:bg-cyan-400/10'
                              }
                            `}
                          >
                            <span className="text-[8px] font-black text-slate-600 group-hover/link:text-cyan-300">#{shot.id}</span>
                            <span className="text-[10px] font-black uppercase tracking-tight">{shot.label}</span>
                            <ChevronRight size={10} className="opacity-50 group-hover/link:opacity-100 transition-opacity" />
                          </button>
                          {i < suggestion.suggestedShots.length - 2 && (
                            <span className="text-slate-700 text-[10px] font-black self-center">›</span>
                          )}
                          {i === suggestion.suggestedShots.length - 2 && (
                            <span className="text-slate-600 text-[9px] font-black self-center uppercase tracking-widest">then</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    {/* Category / Vibe */}
                    <p className="text-[9px] text-slate-500 leading-relaxed font-medium">
                      to capture the{' '}
                      <span className="text-white font-black uppercase">{suggestion.category.name}</span>{' '}
                      vibe.{' '}
                      <span className="text-slate-600 italic">({suggestion.category.description})</span>
                    </p>
                  </div>

                  {/* Apply to Scene CTA */}
                  <button
                    onClick={handleApplyToScene}
                    disabled={activeScene?.isLocked || appliedIds.size === suggestion.suggestedShots.length}
                    className={`
                      w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all
                      ${appliedIds.size === suggestion.suggestedShots.length
                        ? 'bg-green-500/10 border border-green-500/30 text-green-400 cursor-default'
                        : 'bg-[#FF00FF]/10 border border-[#FF00FF]/30 text-[#FF00FF] hover:bg-[#FF00FF]/20 hover:shadow-[0_0_20px_rgba(255,0,255,0.3)] active:scale-95 disabled:grayscale disabled:opacity-50'
                      }
                    `}
                  >
                    {appliedIds.size === suggestion.suggestedShots.length ? (
                      <>
                        <CheckCircle2 size={14} />
                        Applied to Scene
                      </>
                    ) : (
                      <>
                        <Zap size={14} />
                        Apply to Scene
                      </>
                    )}
                  </button>
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sticky Input */}
        <div className="p-8 bg-slate-1000/80 backdrop-blur-3xl border-t border-white/5">
          <form onSubmit={handleAddIdea} className="relative">
            <div className={`absolute -top-12 left-0 px-3 py-1 rounded bg-black/50 border border-white/10 text-[9px] font-black uppercase transition-all ${isOverused(activeTechnique) ? 'text-amber-400 opacity-100' : 'opacity-0'}`}>
              ⚠️ Analysis: Signal Over-Saturation in {activeTechnique} mode.
            </div>
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={activeScene?.isLocked ? "Production Locked" : `Enter ${activeTechnique} thought...`}
              disabled={activeScene?.isLocked || isProcessing}
              className="w-full h-14 bg-slate-900/50 border-2 border-white/5 rounded-2xl px-6 text-sm font-medium text-white placeholder:text-slate-700 focus:border-cyan-500/50 transition-all outline-none disabled:opacity-50"
            />
            <button 
              type="submit"
              disabled={activeScene?.isLocked || isProcessing || !inputValue.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-cyan-500 hover:bg-cyan-400 text-white rounded-xl shadow-lg flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:grayscale disabled:opacity-50"
            >
              {isProcessing ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Zap size={18} />
              )}
            </button>
          </form>
        </div>
      </div>

      {/* ── RIGHT: Shot Atlas Browser (Main Content) ── */}
      <div className="flex-1 flex flex-col bg-slate-1000/50 backdrop-blur-xl transition-all duration-500">
        {/* Filters Portal */}
        {headerSlot && createPortal(
          <div className="flex items-center gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="flex items-center gap-2 border-r border-white/5 pr-6">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border ${!selectedTag ? 'bg-cyan-500 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-slate-900/50 border-white/5 text-slate-600 hover:text-slate-400'}`}
              >
                All
              </button>
              <div className="flex gap-1 overflow-x-auto max-w-[200px] no-scrollbar">
                {ALL_TAGS.slice(0, 5).map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                    className={`
                      px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all border whitespace-nowrap
                      ${selectedTag === tag 
                        ? 'bg-white text-slate-950 border-white' 
                        : 'bg-slate-900 border-white/5 text-slate-500 hover:text-slate-300'}
                    `}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="relative group w-40">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-700 group-focus-within:text-cyan-400 transition-colors" size={12} />
              <input 
                value={atlasSearchQuery}
                onChange={(e) => setAtlasSearchQuery(e.target.value)}
                placeholder="Atlas..." 
                className="h-9 bg-slate-900/50 border border-white/5 rounded-full pl-9 pr-4 text-[9px] font-black uppercase tracking-widest text-slate-300 placeholder:text-slate-800 outline-none focus:border-cyan-500/30 w-full transition-all"
              />
            </div>
          </div>,
          headerSlot
        )}

        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          <div className="flex items-center gap-2 mb-4">
             <Search size={14} className="text-slate-500" />
             <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Atlas Library</h3>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filteredShots.map((shot) => {
              const scene = scenes.find(s => s.id === activeSceneId);
              const usage = scene?.timeline.filter(t => t.atlasId === shot.id).length || 0;
              return (
                <ShotTile 
                  key={shot.id} 
                  shot={shot} 
                  usage={usage} 
                  overuseThreshold={2}
                  isMatched={true}
                  isFlash={lastAddedId === shot.id}
                  isHighlighted={highlightedAtlasId === shot.id}
                  disabled={activeScene?.isLocked}
                  onPush={() => handlePushShot(shot.id)}
                  registerRef={(el) => {
                    if (el) cardRefs.current.set(shot.id, el);
                    else cardRefs.current.delete(shot.id);
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Active Scene Stat */}
        <div className="h-16 border-t border-white/5 px-6 flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="h-6 w-6 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 text-[9px] font-black">
                 {timeline.length}
              </div>
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest italic">{activeScene?.name}</span>
           </div>
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
              <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Sync_Active</span>
           </div>
        </div>
      </div>
    </div>
  );
};

// ─── Sub-Component: Tactical Shot Tile ──────────────────────────────────────────

const ShotTile: React.FC<{ 
  shot: ShotAtlasEntry; 
  usage: number; 
  overuseThreshold: number;
  isMatched: boolean;
  isFlash: boolean;
  isHighlighted: boolean;
  disabled?: boolean;
  onPush: () => void;
  registerRef: (el: HTMLDivElement | null) => void;
}> = ({ shot, usage, overuseThreshold, isMatched, isFlash, isHighlighted, disabled, onPush, registerRef }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [showFlipTooltip, setShowFlipTooltip] = useState(false);
  const [showExpandTooltip, setShowExpandTooltip] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const isWhip = shot.movement?.toLowerCase().includes('whip');
  const isOverused = usage >= overuseThreshold;

  // Kick off Three.js animation 500ms after flip (card rotation completes first)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (isFlipped) {
      setShouldAnimate(false);
      timer = setTimeout(() => setShouldAnimate(true), 500);
    } else {
      setShouldAnimate(false);
    }
    return () => clearTimeout(timer);
  }, [isFlipped]);

  // Mirror Border Intelligence from StoryboardCard + add highlight state
  const borderClass = disabled 
    ? 'border-slate-800 opacity-50 grayscale cursor-not-allowed'
    : isHighlighted
      ? 'border-[#FF00FF] shadow-[0_0_25px_rgba(255,0,255,0.6)] ring-2 ring-[#FF00FF]/50'
      : isWhip 
        ? 'border-[#FF00FF] animate-pulse-magenta shadow-[0_0_15px_rgba(255,0,255,0.4)]' 
        : isOverused 
          ? 'border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.2)]' 
          : 'border-white/10 hover:border-cyan-400';

  return (
    <div 
      className="relative aspect-video group/tile [perspective:1000px]"
      ref={registerRef}
    >
      <div
        className={`
          w-full h-full relative [transform-style:preserve-3d] transition-transform duration-500 ease-in-out
          ${isFlipped ? '[transform:rotateY(180deg)]' : ''}
        `}
      >
        {/* FRONT FACE */}
        <div 
          className={`
            absolute inset-0 [backface-visibility:hidden] rounded-lg border-2 overflow-hidden cursor-pointer transition-all duration-500
            ${!isMatched && !disabled ? 'opacity-20 grayscale pointer-events-none' : 'opacity-100'}
            ${borderClass}
            ${isFlash ? 'ring-2 ring-white z-30' : ''}
            bg-slate-900/50
          `}
          onClick={disabled ? undefined : onPush}
        >
          <img 
            src={shot.sketch_image || shot.thumbnail} 
            alt={shot.label} 
            className="w-full h-full object-cover grayscale opacity-30 group-hover/tile:grayscale-0 group-hover/tile:opacity-100 transition-all duration-700" 
          />
          
          {/* Highlight Banner */}
          <AnimatePresence>
            {isHighlighted && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-0 inset-x-0 px-3 py-1.5 bg-[#FF00FF]/90 flex items-center justify-center"
              >
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-black">← Director's Pick</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Lightbox / Expand Trigger */}
          <div className="absolute top-3 left-3 z-30">
            <button
              onMouseEnter={() => setShowExpandTooltip(true)}
              onMouseLeave={() => setShowExpandTooltip(false)}
              onClick={(e) => { e.stopPropagation(); setIsLightboxOpen(true); }}
              className="w-10 h-10 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 text-white hover:text-cyan-400 flex items-center justify-center opacity-0 scale-90 group-hover/tile:opacity-100 group-hover/tile:scale-100 transition-all duration-300 shadow-2xl"
            >
              <Maximize size={18} />
            </button>
            {showExpandTooltip && (
              <div className="absolute top-12 left-0 px-3 py-1 bg-black border border-cyan-400 rounded text-[9px] font-black text-cyan-400 whitespace-nowrap animate-in fade-in slide-in-from-top-1 duration-200 uppercase tracking-widest shadow-xl">
                INSPECT_SHOT
              </div>
            )}
          </div>
          
          {/* Label Overlay */}
          <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black via-black/80 to-transparent">
             <h4 className={`text-2xl font-black uppercase tracking-tighter leading-none truncate transition-colors duration-300 ${isHighlighted ? 'text-[#FF00FF] drop-shadow-[0_0_10px_rgba(255,0,255,0.6)]' : isFlipped && isMoving ? 'text-[#00F2FF] drop-shadow-[0_0_10px_rgba(0,242,255,0.4)]' : 'text-white'}`}>{shot.label}</h4>
          </div>

          {usage > 0 && (
             <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-black bg-cyan-600 text-white border border-white/20">
                {usage}
             </div>
          )}

          {/* Flip Trigger */}
          <div className="absolute bottom-1 right-1 z-30">
            <button
              onMouseEnter={() => setShowFlipTooltip(true)}
              onMouseLeave={() => setShowFlipTooltip(false)}
              onClick={(e) => { e.stopPropagation(); setIsFlipped(prev => !prev); }}
              className="w-6 h-6 rounded-full bg-slate-950/90 border border-white/10 text-white hover:text-cyan-400 flex items-center justify-center translate-y-full group-hover/tile:translate-y-0 transition-transform duration-300 shadow-xl"
            >
              <RefreshCw size={10} className={isFlipped ? 'rotate-180' : ''} />
            </button>
            {showFlipTooltip && (
              <div className="absolute bottom-8 right-0 px-2 py-1 bg-black border border-cyan-400 rounded text-[8px] font-black text-cyan-400 whitespace-nowrap animate-in fade-in slide-in-from-bottom-1 duration-200 uppercase">
                {isFlipped ? 'RETURN' : 'FPV PREVIZ'}
              </div>
            )}
          </div>
        </div>

        {/* BACK FACE */}
        <div 
          className={`
            absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-lg border-2 bg-slate-1000 overflow-hidden shadow-[0_0_20px_rgba(6,182,212,0.3)]
            ${isWhip ? 'border-[#FF00FF]' : 'border-cyan-500'}
          `}
        >
           {isFlipped && (
             <>
               <CameraPreViz 
                 shotCode={shot.shot_code || shot.id} 
                 movement={shot.movement}
                 shouldAnimate={shouldAnimate}
                 onMoveChange={setIsMoving}
                 onClose={() => setIsFlipped(false)} 
               />
               <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none z-50 w-full text-center px-4">
                <h4 className={`text-lg font-black uppercase tracking-tighter drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] transition-colors duration-300 ${isMoving ? 'text-[#00F2FF]' : 'text-white'}`}>{shot.label}</h4>
              </div>
             </>
           )}
        </div>
      </div>

      <Lightbox 
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        mode="brainstorm"
        image={shot.sketch_image || shot.thumbnail}
        id={shot.id}
        label={shot.label}
        description={shot.description}
      />
    </div>
  );
};
