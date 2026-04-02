import React, { useState } from 'react';
import { 
  Sparkles, PenTool, LayoutPanelTop, Database, Play, 
  Box, Search, Settings, Plus, Trash2, Edit3, FolderOpen,
  ChevronDown, Check, Clock
} from 'lucide-react';
import { useStore } from './store/useStore';
import { StoryboardTimeline } from './components/StoryboardTimeline';
import { BrainstormMode } from './components/BrainstormMode';
import { ShotDesignerMode } from './components/ShotDesignerMode';
import { AssetGallery } from './components/AssetGallery';
import { SettingsView } from './components/SettingsView';
import { PreviewMode } from './components/PreviewMode';
import { Toast } from './components/common/Toast';

// Placeholder components for the other modes
const ScriptMode = () => (
  <div className="flex-1 flex flex-col items-center justify-center text-slate-800/20 font-black p-12">
    <PenTool size={120} strokeWidth={0.5} />
    <h2 className="text-2xl mt-8 tracking-[0.5em] uppercase">Script Hub</h2>
    <p className="text-xs mt-4 tracking-widest text-slate-700">LOAD SCREENPLAY TO BEGIN</p>
  </div>
);

export default function App() {
  const { 
    currentMode, setMode, activeSceneId, setActiveScene, scenes,
    addScene, deleteScene, renameScene, resetAtlas,
    clearActiveSceneTimeline, undoClearActiveSceneTimeline
  } = useStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isSceneMenuOpen, setIsSceneMenuOpen] = useState(false);
  const [isToastVisible, setIsToastVisible] = useState(false);

  const sidebarWidth = (isExpanded || isHovered) ? 'w-64' : 'w-[80px]';
  const activeScene = scenes.find(s => s.id === activeSceneId) || scenes[0];

  const handleAddScene = () => {
    const name = window.prompt('Enter Scene Name:', `Scene ${scenes.length + 1}`);
    if (name) addScene(name);
  };

  const renderContent = () => {
    switch (currentMode) {
      case 'asset-gallery': return <AssetGallery />;
      case 'brainstorm': return <BrainstormMode />;
      case 'shot-designer': return <ShotDesignerMode />;
      case 'script': return <ScriptMode />;
      case 'storyboard': return <StoryboardTimeline />;
      case 'settings': return <SettingsView />;
      case 'playback': return <PreviewMode />;
      default: return <StoryboardTimeline />;
    }
  };

  const navItems = [
    { mode: 'asset-gallery', icon: FolderOpen, label: 'Asset Gallery' },
    { mode: 'brainstorm', icon: Sparkles, label: 'Brainstorm' },
    { mode: 'shot-designer', icon: Box, label: 'Shot Designer' },
    { mode: 'script', icon: PenTool, label: 'Script' },
    { mode: 'storyboard', icon: LayoutPanelTop, label: 'Storyboard' },
  ] as const;

  return (
    <div className="flex h-screen bg-slate-1000 text-slate-100 overflow-hidden font-outfit select-none">
      {/* ── Sidebar ── */}
      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`h-full bg-slate-950/50 backdrop-blur-3xl border-r border-slate-900/50 flex flex-col z-50 transition-all duration-500 ease-in-out ${sidebarWidth}`}
      >
        <div className="p-6 lg:p-8 mb-10 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div 
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-10 h-10 rounded-[18px] bg-gradient-to-br from-cyan-500 to-cyan-700 flex items-center justify-center text-white shadow-[0_0_40px_rgba(6,182,212,0.3)] cursor-pointer transform active:scale-95 transition-all"
              >
                <Box size={20} />
              </div>
              {(isExpanded || isHovered) && (
                <div className="flex flex-col animate-in fade-in slide-in-from-left-2 duration-500">
                  <span className="text-xl font-black tracking-tighter text-slate-100 leading-none italic uppercase">Atlas</span>
                  <span className="text-xs font-bold text-cyan-500 tracking-widest uppercase mt-1 whitespace-nowrap">Intelligence</span>
                </div>
              )}
           </div>
        </div>

        <nav className="flex-1 px-3 flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.mode}
              onClick={() => setMode(item.mode)}
              className={`
                group relative flex items-center gap-4 px-4 py-4 rounded-[22px] transition-all duration-500
                ${currentMode === item.mode 
                  ? 'bg-slate-900/80 text-cyan-400 border border-white/5 shadow-2xl' 
                  : 'text-slate-600 hover:text-slate-300 hover:bg-white/5 border border-transparent'}
              `}
            >
              <item.icon size={22} className={`${currentMode === item.mode ? 'text-cyan-400' : 'group-hover:scale-110 group-hover:text-slate-400 transition-all'} shrink-0`} />
              {(isExpanded || isHovered) && (
                <span className="text-sm font-bold tracking-wide uppercase whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-500">
                  {item.label}
                </span>
              )}
              
              {currentMode === item.mode && (
                <div className="absolute right-4 w-1 h-1 bg-cyan-500 rounded-full shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 lg:p-8 space-y-6">
           <button 
             onClick={() => setMode('playback')}
             className={`
               w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group
               ${currentMode === 'playback' ? 'bg-purple-600/10 text-purple-400 border border-purple-500/20' : 'text-slate-600 hover:text-slate-300'}
             `}
           >
             <Play size={20} className="group-hover:scale-110 transition-transform shrink-0" />
             {(isExpanded || isHovered) && (
               <span className="text-[10px] font-black tracking-[0.2em] uppercase whitespace-nowrap animate-in fade-in slide-in-from-left-2 duration-500">Preview</span>
             )}
           </button>

           <div className="flex items-center gap-4 px-1">
              <div className="w-10 h-10 rounded-[18px] border border-slate-800 bg-slate-950 p-0.5 shadow-2xl overflow-hidden shrink-0 group cursor-pointer">
                <img src="https://api.dicebear.com/7.x/shapes/svg?seed=Stitch&backgroundColor=0f172a" alt="user" className="w-full h-full object-cover rounded-[16px] group-hover:scale-110 transition-transform duration-700" />
              </div>
              {(isExpanded || isHovered) && (
                <div className="overflow-hidden animate-in fade-in slide-in-from-left-2 duration-500">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-700 mb-0.5">Director</p>
                  <p className="text-xs font-bold text-slate-400 truncate tracking-tight">System_Lucid</p>
                </div>
              )}
           </div>
        </div>
      </aside>

      {/* ── Main Surface ── */}
      <main className="flex-1 h-full relative overflow-hidden bg-slate-950 flex flex-col font-outfit">
        
        {/* ── Tactical Global Header (Compacted v3) ── */}
        <header className="h-12 px-6 flex items-center justify-between border-b border-white/5 bg-slate-950/80 backdrop-blur-3xl z-50 shrink-0 relative">
           
           {/* Left: Branding (Home Reset) */}
           <div 
             onClick={resetAtlas}
             className="flex items-center gap-4 z-10 cursor-pointer group hover:opacity-80 transition-all"
           >
              <div className="flex items-center gap-2 text-cyan-500">
                 <Clock size={16} strokeWidth={2.5} className="animate-pulse group-hover:scale-110 transition-transform" />
                 <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-100 italic group-hover:text-white transition-colors">
                    the lair <span className="text-cyan-500 not-italic">time</span>
                 </span>
              </div>
              <div className="w-px h-4 bg-white/10 mx-2" />
              <div className="text-[10px] font-black tracking-widest text-slate-500 uppercase group-hover:text-cyan-400 transition-colors">
                Stitch <span className="text-slate-700">v.4</span>
              </div>
           </div>

           {/* Center: Enhanced Scene Dropdown (Absolutely Centered) */}
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative pointer-events-auto flex items-center gap-2">
                 <button 
                   onClick={() => setIsSceneMenuOpen(!isSceneMenuOpen)}
                   className="h-8 px-4 rounded-full bg-slate-900 border border-white/5 flex items-center gap-3 hover:border-cyan-500/30 transition-all group min-w-[200px] justify-between shadow-2xl"
                 >
                    <div className="flex items-center gap-2.5">
                       <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 group-hover:text-cyan-400 transition-colors">
                          {activeScene?.name}
                       </span>
                       <span className="text-[8px] font-bold text-slate-600 bg-slate-800/50 px-1.5 py-0.5 rounded-md border border-white/5">
                         {activeScene?.timeline.length ?? 0}
                       </span>
                    </div>
                    <ChevronDown size={12} className={`text-slate-600 transition-transform ${isSceneMenuOpen ? 'rotate-180' : ''}`} />
                 </button>

                 <button
                   onClick={() => {
                     clearActiveSceneTimeline();
                     setIsToastVisible(true);
                   }}
                   disabled={!activeScene || activeScene.timeline.length === 0 || activeScene.isLocked}
                   title="Clear Active Scene Sequence"
                   className={`
                     w-8 h-8 rounded-full flex items-center justify-center transition-all border
                     ${(activeScene && activeScene.timeline.length > 0 && !activeScene.isLocked)
                       ? 'bg-slate-900 border-white/5 text-slate-500 hover:text-red-400 hover:border-red-500/30 shadow-2xl'
                       : 'bg-slate-950/50 border-white/5 text-slate-800 cursor-not-allowed opacity-50'
                     }
                   `}
                 >
                    <Trash2 size={14} strokeWidth={2.5} />
                 </button>

                 {isSceneMenuOpen && (
                   <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[240px] bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] overflow-hidden z-[60] py-2 animate-in fade-in zoom-in-95 duration-200">
                      <div className="px-4 py-2 mb-1 border-b border-white/5">
                         <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Select Sequence</span>
                      </div>
                      {scenes.map(scene => (
                        <button
                          key={scene.id}
                          onClick={() => { setActiveScene(scene.id); setIsSceneMenuOpen(false); }}
                          className={`w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-all ${activeSceneId === scene.id ? 'text-cyan-400 bg-cyan-500/5' : 'text-slate-400'}`}
                        >
                           <div className="flex items-center gap-3">
                             <div className={`w-1.5 h-1.5 rounded-full ${activeSceneId === scene.id ? 'bg-cyan-500 shadow-[0_0_8px_cyan]' : 'bg-slate-800'}`} />
                             <span className="text-[11px] font-bold uppercase tracking-widest">{scene.name} ({scene.timeline.length})</span>
                           </div>
                           {activeSceneId === scene.id && <Check size={12} />}
                        </button>
                      ))}
                      <div className="h-px bg-white/5 my-2" />
                      <button 
                        onClick={() => { handleAddScene(); setIsSceneMenuOpen(false); }}
                        className="w-full px-4 py-3 flex items-center gap-4 text-cyan-500 hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors"
                      >
                         <div className="w-6 h-6 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                            <Plus size={14} />
                         </div>
                         <span className="text-sm font-bold uppercase tracking-wide">Project New Scene</span>
                      </button>
                   </div>
                 )}
              </div>
           </div>

           {/* Right: Toolbar Controls */}
           <div className="flex items-center gap-1 z-10 px-2">
              <div id="mode-header-slot" className="mr-4 flex items-center" />
              <button className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/5 transition-all">
                 <Search size={16} strokeWidth={2.5} />
              </button>
              <button 
                onClick={() => setMode('settings')}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${currentMode === 'settings' ? 'text-cyan-400 bg-cyan-500/10' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
              >
                 <Settings size={16} strokeWidth={2.5} />
              </button>
           </div>
        </header>

        <div className="flex-1 overflow-hidden relative">
          <div className="h-full flex flex-col mode-transition-enter relative z-10">
            {renderContent()}
          </div>
        </div>
        <Toast 
          message="Sequence Cleared"
          isVisible={isToastVisible}
          onClose={() => setIsToastVisible(false)}
          onUndo={undoClearActiveSceneTimeline}
        />
      </main>
    </div>
  );
}