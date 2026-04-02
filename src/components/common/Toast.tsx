import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RotateCcw } from 'lucide-react';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
  onUndo?: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ 
  message, 
  isVisible, 
  onClose, 
  onUndo, 
  duration = 5000 
}) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose, duration]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9, x: '-50%' }}
          animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
          exit={{ opacity: 0, scale: 0.9, x: '-50%' }}
          className="fixed bottom-12 left-1/2 z-[100] flex items-center gap-5 bg-slate-900/90 backdrop-blur-2xl border border-white/10 px-6 py-4 rounded-[28px] shadow-[0_30px_60px_rgba(0,0,0,0.6)] border-t border-white/20 whitespace-nowrap"
        >
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.8)]" />
            <span className="text-[13px] font-bold text-slate-100 tracking-tight">{message}</span>
          </div>

          {(onUndo) && (
            <>
              <div className="h-4 w-px bg-white/10 mx-1" />
              <button
                onClick={() => {
                  onUndo();
                  onClose();
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 active:scale-95 transition-all text-[10px] font-black uppercase tracking-[0.2em]"
              >
                <RotateCcw size={14} />
                Undo Action
              </button>
            </>
          )}

          <button
            onClick={onClose}
            className="ml-2 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 text-slate-500 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={16} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
