import React, { useState } from 'react';
import { HistoryItem } from '../types';
import { Copy, Check, Eye, EyeOff, ShieldAlert, ShieldCheck, HelpCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface PasswordHistoryProps {
  history: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
}

export default function PasswordHistory({ history, onSelect, onClear }: PasswordHistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showPlaintext, setShowPlaintext] = useState<{ [key: string]: boolean }>({});

  const handleCopy = async (e: React.MouseEvent, item: HistoryItem) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(item.password);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const toggleShowPlaintext = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setShowPlaintext((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Maps strength level to a color tag
  const strengthConfigs = {
    weak: { bg: 'bg-red-500/10 text-red-400 border border-red-500/20', dot: 'bg-red-500' },
    medium: { bg: 'bg-amber-500/10 text-amber-400 border border-amber-500/20', dot: 'bg-amber-500' },
    strong: { bg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20', dot: 'bg-emerald-500' },
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4.5 space-y-4">
      {/* Header Row */}
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Password History
          </h4>
          <p className="text-[10px] text-slate-500 font-mono">STRICTLY EPHEMERAL STATE (LAST 5)</p>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-[10px] uppercase font-semibold text-slate-500 hover:text-red-400 active:scale-95 transition-all text-xs focus:outline-none"
            aria-label="Clear ephemeral password history"
          >
            Clear Log
          </button>
        )}
      </div>

      {/* History Items Container */}
      <div className="space-y-2 max-h-[295px] overflow-y-auto pr-1">
        <AnimatePresence initial={false}>
          {history.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 text-center text-slate-500 rounded-lg bg-slate-950/20 border border-dashed border-slate-800/40 flex flex-col items-center justify-center gap-2"
            >
              <HelpCircle size={22} className="text-slate-600" />
              <p className="text-xs max-w-[220px] leading-relaxed">
                No cryptographic passwords logged yet. Generated values appear here.
              </p>
            </motion.div>
          ) : (
            history.map((item) => {
              const isRevealed = !!showPlaintext[item.id];
              const isCopied = copiedId === item.id;
              const config = strengthConfigs[item.strength];

              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, x: -15, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: 30, height: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  onClick={() => onSelect(item)}
                  className="group relative flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-slate-900/60 hover:border-slate-700/80 cursor-pointer transition-all duration-150 overflow-hidden"
                  title="Click to mount password into active view"
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Obscured/Revealed Text */}
                      <span className="font-mono text-xs font-bold text-slate-200 tracking-wider transition-colors duration-150 truncate">
                        {isRevealed ? item.password : '••••••••••••••••'}
                      </span>

                      {/* Display Info Badge */}
                      <span className="text-[10px] text-slate-500 font-mono bg-slate-900 border border-slate-800 px-1 py-0.2 rounded shrink-0">
                        L: {item.length}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-1.5 text-[9px] text-slate-500">
                      {/* Strength Dot */}
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
                        <span className="capitalize">{item.strength}</span>
                      </div>
                      <span>•</span>
                      {/* Timestamp text */}
                      <span className="font-mono">{item.timestamp}</span>
                    </div>
                  </div>

                  {/* Quick-Action Controls */}
                  <div className="flex items-center gap-1 shrink-0">
                    {/* View Obscure Toggle */}
                    <button
                      type="button"
                      onClick={(e) => toggleShowPlaintext(e, item.id)}
                      title={isRevealed ? "Obscure password" : "Reveal password"}
                      className="p-1 rounded text-slate-500 hover:text-slate-300 hover:bg-slate-800 active:scale-95 transition-all"
                      aria-label="Toggle password visibility in history"
                    >
                      {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>

                    {/* Copy Control */}
                    <button
                      type="button"
                      onClick={(e) => handleCopy(e, item)}
                      title="Copy item immediately"
                      className={`p-1.5 rounded transition-all flex items-center justify-center ${
                        isCopied
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-sky-400'
                      }`}
                      aria-label="Copy password history item immediately to clipboard"
                    >
                      {isCopied ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
