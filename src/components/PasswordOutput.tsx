import React, { useState } from 'react';
import { Copy, Check, RefreshCw, Eye, EyeOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface PasswordOutputProps {
  password: string;
  onRegenerate: () => void;
  error: string | null;
}

export default function PasswordOutput({ password, onRegenerate, error }: PasswordOutputProps) {
  const [copied, setCopied] = useState(false);
  const [reveal, setReveal] = useState(true);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy password', err);
    }
  };

  return (
    <div className="w-full space-y-2">
      {/* Label & Security Hint */}
      <div className="flex items-center justify-between">
        <label htmlFor="generated-password-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Generated Output
        </label>
        {password && (
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">
            Client-Side Secure
          </span>
        )}
      </div>

      {/* Main output bar container */}
      <div className="relative flex items-center bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/60 transition-all duration-200">
        
        {/* Absolute Error Banner inside block if needed */}
        {error ? (
          <div className="flex-1 text-red-400 font-medium text-sm flex items-center select-none font-sans py-1">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-2.5" />
            {error}
          </div>
        ) : (
          <input
            id="generated-password-input"
            type={reveal ? "text" : "password"}
            readOnly
            placeholder="No options selected..."
            value={password || "Click Generate Button below"}
            className={`flex-1 bg-transparent border-none outline-none font-mono text-base md:text-lg select-all tracking-wide ${
              password
                ? 'text-slate-100 select-all selection:bg-blue-600/30'
                : 'text-slate-500 italic select-none'
            }`}
          />
        )}

        {/* Output Action Panel */}
        {password && !error && (
          <div className="flex items-center gap-1 ml-2">
            {/* Reveal/Hide Toggle */}
            <button
              onClick={() => setReveal(!reveal)}
              title={reveal ? "Hide characters" : "Show characters"}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 active:scale-95 transition-all text-xs"
              aria-label={reveal ? "Hide password" : "Show password"}
            >
              {reveal ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>

            {/* Quick Regenerate */}
            <button
              onClick={onRegenerate}
              title="Regenerate password with same settings"
              className="p-1.5 rounded-lg text-slate-400 hover:text-sky-400 hover:bg-slate-800/80 active:scale-95 transition-all"
              aria-label="Regenerate password"
            >
              <motion.div whileTap={{ rotate: 180 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}>
                <RefreshCw size={18} />
              </motion.div>
            </button>

            {/* Copy Button */}
            <div className="relative">
              <button
                onClick={handleCopy}
                disabled={!password}
                title="Copy to clipboard"
                className={`p-2 rounded-lg font-medium transition-all duration-150 flex items-center justify-center ${
                  copied
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20'
                } active:scale-95`}
                aria-label="Copy password to clipboard"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
              </button>

              <AnimatePresence>
                {copied && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    transition={{ duration: 0.15 }}
                    className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-950 border border-emerald-500/40 text-emerald-400 px-3 py-1.5 rounded-md text-xs font-semibold shadow-xl whitespace-nowrap flex items-center gap-1.5 z-20 cyber-glow-green"
                  >
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    Copied Securely!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
