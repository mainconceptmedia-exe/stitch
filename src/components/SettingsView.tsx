import React from 'react';
import { useStore, ThemeName } from '../store/useStore';
import { 
  Monitor, Layout, Layers, Save, 
  Download, Palette, Type, Globe, Check,
  X, AlertTriangle
} from 'lucide-react';

export function SettingsView() {
  const { settings, updateSettings, setMode, clearProjectData } = useStore();

  const handleUpdate = (updates: any) => {
    updateSettings(updates);
  };

  const themes: { id: ThemeName; label: string; color: string }[] = [
    { id: 'dark', label: 'Onyx Dark', color: 'bg-slate-900' },
    { id: 'light', label: 'Paper White', color: 'bg-slate-100' },
    { id: 'nordic', label: 'Nordic Frost', color: 'bg-slate-800' },
    { id: 'lair', label: 'Cyber Lair', color: 'bg-black border border-cyan-500/20' },
    { id: 'neon', label: 'Neon Night', color: 'bg-indigo-950' },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-8 lg:p-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tighter italic uppercase text-slate-100 mb-2">Project Control</h1>
            <p className="text-base text-slate-200 font-bold tracking-wide">Configure your production environment and global overrides.</p>
          </div>
          <button 
            onClick={() => setMode('storyboard')}
            className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-slate-200 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Production Info */}
          <section className="space-y-6 bg-slate-900/50 border border-white/5 p-8 rounded-3xl backdrop-blur-3xl">
            <div className="flex items-center gap-3 mb-2">
              <Globe size={20} className="text-cyan-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-200">Production</h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-2 ml-1">Entity Name</label>
                <input 
                  type="text" 
                  value={settings.llcName}
                  onChange={(e) => handleUpdate({ llcName: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-base text-slate-100 focus:border-cyan-500/50 outline-none transition-all font-bold"
                />
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-2 ml-1">Lead Director</label>
                <input 
                  type="text" 
                  value={settings.directorName}
                  onChange={(e) => handleUpdate({ directorName: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-base text-slate-100 focus:border-cyan-500/50 outline-none transition-all font-bold"
                />
              </div>
            </div>
          </section>

          {/* Theme & Visuals */}
          <section className="space-y-6 bg-slate-900/50 border border-white/5 p-8 rounded-3xl backdrop-blur-3xl">
            <div className="flex items-center gap-3 mb-2">
              <Palette size={20} className="text-purple-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-200">Visual DNA</h2>
            </div>
            
            <div className="grid grid-cols-5 gap-3">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleUpdate({ theme: t.id })}
                  className={`
                    group relative aspect-square rounded-2xl ${t.color} flex items-center justify-center transition-all overflow-hidden
                    ${settings.theme === t.id ? 'ring-2 ring-cyan-500 ring-offset-4 ring-offset-slate-950 scale-95' : 'opacity-60 hover:opacity-100 hover:scale-105'}
                  `}
                  title={t.label}
                >
                  {settings.theme === t.id && <Check size={20} className="text-cyan-500" />}
                </button>
              ))}
            </div>

            <div className="pt-4 border-t border-white/5">
              <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-3 ml-1">UI Scaling</label>
              <input 
                type="range" 
                min="0.8" 
                max="1.2" 
                step="0.05"
                value={settings.uiScale}
                onChange={(e) => handleUpdate({ uiScale: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 opacity-80 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between mt-2 px-1">
                <span className="text-xs font-bold text-slate-400">80%</span>
                <span className="text-xs font-bold text-slate-400">120%</span>
              </div>
            </div>
          </section>

          {/* Technical Specs */}
          <section className="space-y-6 bg-slate-900/50 border border-white/5 p-8 rounded-3xl backdrop-blur-3xl">
            <div className="flex items-center gap-3 mb-2">
              <Monitor size={20} className="text-amber-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-200">Technical Config</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-2 ml-1">Aspect Ratio</label>
                <select 
                  value={settings.aspectRatio}
                  onChange={(e) => handleUpdate({ aspectRatio: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-base text-slate-100 focus:border-cyan-500/50 outline-none transition-all font-bold appearance-none cursor-pointer"
                >
                  <option value="16:9">Widescreen (16:9)</option>
                  <option value="9:16">Vertical (9:16)</option>
                  <option value="2.39:1">Anamorphic (2.39:1)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-2 ml-1">Quality</label>
                <select 
                   value={settings.renderQuality}
                   onChange={(e) => handleUpdate({ renderQuality: e.target.value })}
                   className="w-full bg-slate-950 border border-white/10 rounded-2xl px-5 py-4 text-base text-slate-100 focus:border-cyan-500/50 outline-none transition-all font-bold appearance-none cursor-pointer"
                >
                  <option value="draft">Draft (Fast)</option>
                  <option value="master">Master (High)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold uppercase tracking-wide text-slate-200 mb-2 ml-1">Provider Architecture</label>
              <div className="grid grid-cols-2 gap-2">
                {['gemini', 'replicate'].map((p) => (
                  <button
                    key={p}
                    onClick={() => handleUpdate({ apiProvider: p })}
                    className={`px-5 py-4 rounded-2xl border text-sm font-bold tracking-wide uppercase transition-all ${settings.apiProvider === p ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400' : 'bg-slate-950 border-white/10 text-slate-400 hover:text-slate-200'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Preview Rhythm */}
          <section className="space-y-6 bg-slate-900/50 border border-white/5 p-8 rounded-3xl backdrop-blur-3xl md:col-span-2">
            <div className="flex items-center gap-3 mb-2">
              <Layout size={20} className="text-cyan-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-200">Preview Rhythm</h2>
              <span className="ml-auto text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 tabular-nums">
                {(settings.previewDuration ?? 2.0).toFixed(1)}s / clip
              </span>
            </div>

            <div className="space-y-4">
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.1}
                value={settings.previewDuration ?? 2.0}
                onChange={(e) => handleUpdate({ previewDuration: parseFloat(e.target.value) })}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between px-1">
                <div className="text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">0.5s</div>
                  <div className="text-[9px] font-bold text-slate-600 mt-0.5">Chaotic Montage</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">5.0s</div>
                  <div className="text-[9px] font-bold text-slate-600 mt-0.5">Cinematic Reveal</div>
                </div>
              </div>
              <p className="text-xs text-slate-500 font-bold leading-relaxed border-t border-white/5 pt-4">
                Sets the <span className="text-cyan-400">Visual Tempo</span> of your animatic preview. This duration controls how long each shot is displayed during playback and Theater Mode.
              </p>
            </div>
          </section>


          <section className="space-y-6 bg-red-500/5 border border-red-500/10 p-8 rounded-3xl backdrop-blur-3xl">
            <div className="flex items-center gap-3 mb-2">
              <AlertTriangle size={20} className="text-red-500" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-red-500/80">Risk Operations</h2>
            </div>
            
            <div className="p-5 rounded-2xl bg-red-500/5 border border-red-500/10 mb-4">
              <p className="text-sm text-red-400/90 font-bold leading-relaxed italic">
                Destroying project data will flush all scenes, shots, and local temporal states. This action is irreversible.
              </p>
            </div>

            <button 
              onClick={() => {
                if (window.confirm('IRREVERSIBLE: Clear all production data?')) {
                  clearProjectData();
                  setMode('storyboard');
                }
              }}
              className="w-full py-5 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold tracking-widest uppercase hover:bg-red-500 hover:text-white transition-all shadow-lg active:scale-[0.98]"
            >
              Flush Project Database
            </button>
          </section>

        </div>

        {/* Footer Attribution */}
        <div className="mt-16 pt-12 border-t border-white/10 flex flex-col items-center">
            <div className="flex items-center gap-6 mb-6">
              <img src="/logo-placeholder.png" alt="Shot Atlas" className="h-8 opacity-40 grayscale invert" />
            </div>
            <p className="text-xs font-bold tracking-widest uppercase text-slate-400">Shot Atlas v2.4 // Powered by Lucid Systems</p>
        </div>

      </div>
    </div>
  );
}
