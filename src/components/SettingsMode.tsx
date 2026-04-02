import React from 'react';
import { useStore, ThemeName } from '../store/useStore';
import { Settings, Monitor, Database, Sliders, AlertTriangle, Palette, Music } from 'lucide-react';

// ─── Theme Definitions ────────────────────────────────────────────────────────

const THEMES: { id: ThemeName; label: string; colors: [string, string, string] }[] = [
  { id: 'dark',   label: 'Dark',         colors: ['#000000', '#0f172a', '#06b6d4'] },
  { id: 'light',  label: 'Light',        colors: ['#f8fafc', '#ffffff', '#0891b2'] },
  { id: 'nordic', label: 'Nordic',       colors: ['#0f172a', '#1e293b', '#60a5fa'] },
  { id: 'lair',   label: 'The Lair',     colors: ['#050505', '#1a1005', '#f59e0b'] },
  { id: 'neon',   label: 'Neon Session', colors: ['#09090b', '#18181b', '#d946ef'] },
];

export const SettingsMode: React.FC = () => {
  const { settings, updateSettings, clearProjectData } = useStore();

  const handleThemeChange = (theme: ThemeName) => {
    updateSettings({ theme });
    document.documentElement.dataset.theme = theme;
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to completely clear all project data? This cannot be undone.')) {
      clearProjectData();
      window.location.reload();
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-6 py-8" style={{ backgroundColor: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto space-y-12">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3" style={{ color: 'var(--text)' }}>
            <Settings style={{ color: 'var(--primary)' }} />
            Master Settings
          </h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
            Configure rendering engines, 3D stage preferences, themes, and project management.
          </p>
        </div>

        {/* Section: Theme Selector */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 pb-2"
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--border)' }}>
            <Palette size={18} />
            Theme
          </h2>
          <div className="flex gap-4 flex-wrap">
            {THEMES.map((t) => {
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => handleThemeChange(t.id)}
                  className={`
                    relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all
                    ${active ? 'shadow-lg scale-105' : 'hover:scale-102 opacity-70 hover:opacity-100'}
                  `}
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  {/* Color swatch row */}
                  <div className="flex gap-1">
                    {t.colors.map((c, i) => (
                      <div key={i} className="w-6 h-6 rounded-md" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}>
                    {t.label}
                  </span>
                  {active && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full"
                         style={{ backgroundColor: 'var(--accent)' }} />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section A: Rendering Engine */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 pb-2"
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--border)' }}>
            <Monitor size={18} />
            Rendering Engine (Global AI)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SettingsSelect label="API Provider" value={settings.apiProvider}
              onChange={(v) => updateSettings({ apiProvider: v as any })}
              options={[
                { value: 'gemini', label: 'Gemini (Current/Free-tier)' },
                { value: 'replicate', label: 'Replicate (Production/Paid)' },
              ]} />
            <SettingsSelect label="Default Aspect Ratio" value={settings.aspectRatio}
              onChange={(v) => updateSettings({ aspectRatio: v as any })}
              options={[
                { value: '16:9', label: '16:9 (Film)' },
                { value: '9:16', label: '9:16 (Socials/TikTok)' },
                { value: '2.39:1', label: '2.39:1 (Anamorphic Cinema)' },
              ]} />
            <SettingsSelect label="Render Quality" value={settings.renderQuality}
              onChange={(v) => updateSettings({ renderQuality: v as any })}
              options={[
                { value: 'draft', label: 'Draft (Fast / Low-res)' },
                { value: 'master', label: 'Master (Slow / High-res)' },
              ]} />
          </div>
        </section>

        {/* Section B: 3D Stage Settings */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 pb-2"
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--border)' }}>
            <Sliders size={18} />
            3D Stage Settings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SettingsSelect label="Default Lens" value={settings.defaultLens}
              onChange={(v) => updateSettings({ defaultLens: v })}
              options={[
                { value: '14mm Ultra-Wide', label: '14mm Ultra-Wide' },
                { value: '35mm Cinematic', label: '35mm Cinematic' },
                { value: '50mm (Nifty Fifty)', label: '50mm (Nifty Fifty)' },
                { value: '85mm Portrait', label: '85mm Portrait' },
              ]} />
            <SettingsCheckbox label="Show Cyan Floor Grid" checked={settings.gridVisibility}
              onChange={(v) => updateSettings({ gridVisibility: v })} />
            <SettingsCheckbox label="Auto-Snap On Scene Entry" checked={settings.autoSnap}
              onChange={(v) => updateSettings({ autoSnap: v })} />
          </div>

          {/* Preview Clip Duration slider */}
          <div className="mt-6 space-y-3 max-w-xl">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Preview Clip Duration
              </label>
              <span className="text-sm font-black tabular-nums px-3 py-0.5 rounded-full"
                style={{ background: 'var(--surface)', color: 'var(--accent)', border: '1px solid var(--border)' }}>
                {(settings.previewDuration ?? 2.0).toFixed(1)}s
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={5.0}
              step={0.1}
              value={settings.previewDuration ?? 2.0}
              onChange={(e) => updateSettings({ previewDuration: parseFloat(e.target.value) })}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: 'var(--accent)' }}
            />
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              <span>0.5s — Chaotic Montage</span>
              <span>5.0s — Cinematic Reveal</span>
            </div>
          </div>
        </section>

        {/* Section B.5: Audio Settings */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 pb-2"
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--border)' }}>
            <Music size={18} />
            Audio Playback
          </h2>
          <div className="space-y-2 max-w-xl">
            <label className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Master Audio URL
            </label>
            <input type="text" value={settings.masterAudioUrl || ''} placeholder="https://..."
              onChange={(e) => updateSettings({ masterAudioUrl: e.target.value })}
              className="w-full text-sm rounded-lg px-3 py-2 outline-none transition-all"
              style={{
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
              }} />
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Provide a direct URL to an mp3/wav file. This will play during Screen Film playback.
            </p>
          </div>
        </section>

        {/* Section C: Project Management */}
        <section className="space-y-6">
          <h2 className="text-lg font-bold flex items-center gap-2 pb-2"
              style={{ color: 'var(--accent)', borderBottom: '1px solid var(--border)' }}>
            <Database size={18} />
            Project Management
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SettingsSelect label="Export Format" value={settings.exportFormat}
              onChange={(v) => updateSettings({ exportFormat: v as any })}
              options={[
                { value: 'pdf', label: 'PDF Document' },
                { value: 'png', label: 'PNG Strip' },
                { value: 'json', label: 'JSON Data' },
              ]} />
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Auto-Save Interval (Minutes)
              </label>
              <input type="number" min="1" max="60" value={settings.autoSaveInterval}
                onChange={(e) => updateSettings({ autoSaveInterval: parseInt(e.target.value, 10) })}
                className="w-full text-sm rounded-lg px-3 py-2 outline-none transition-all"
                style={{
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border)',
                  color: 'var(--text)',
                }} />
            </div>

            {/* Nuclear Option */}
            <div className="md:col-span-2 mt-4 p-4 rounded-xl border border-red-900/50 bg-red-950/20">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-red-400 font-bold flex items-center gap-2">
                    <AlertTriangle size={16} />
                    Danger Zone
                  </h3>
                  <p className="text-sm text-slate-200 mt-1 max-w-lg">
                    Permanently clear all scenes, layers, identities, and timeline clips.
                  </p>
                </div>
                <button onClick={handleClearData}
                  className="px-4 py-2 bg-red-900 hover:bg-red-800 text-red-200 text-sm font-bold rounded-lg transition-colors border border-red-700">
                  Clear All Project Data
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

// ─── Shared Sub-components ────────────────────────────────────────────────────

const SettingsSelect: React.FC<{
  label: string; value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}> = ({ label, value, onChange, options }) => (
  <div className="space-y-2">
    <label className="text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
      {label}
    </label>
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full text-sm rounded-lg px-3 py-2 outline-none transition-all"
      style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        color: 'var(--text)',
      }}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const SettingsCheckbox: React.FC<{
  label: string; checked: boolean; onChange: (v: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <div className="flex items-center gap-3 pt-6">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}
      className="w-4 h-4 rounded cursor-pointer transition-colors"
      style={{ accentColor: 'var(--accent)' }} />
    <span className="text-sm cursor-pointer select-none" style={{ color: 'var(--text)' }}>
      {label}
    </span>
  </div>
);
