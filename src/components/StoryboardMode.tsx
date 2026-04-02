import React from 'react';
import { AtlasGrid } from './AtlasGrid';

export const StoryboardMode: React.FC = () => {
  return (
    <div className="flex-1 flex flex-col h-full bg-black overflow-hidden relative font-outfit">
      {/* ── Background Ambience ── */}
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-cyan-600/5 blur-[180px] rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none z-0" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-600/5 blur-[160px] rounded-full translate-y-1/3 -translate-x-1/4 pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none mix-blend-overlay z-0" />
      
      <div className="relative z-10 flex-1 flex flex-col h-full animate-in fade-in duration-1000">
        <AtlasGrid />
      </div>
    </div>
  );
};
