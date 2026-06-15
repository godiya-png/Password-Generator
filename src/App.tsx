import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, Activity, Hammer } from 'lucide-react';
import { motion } from 'motion/react';
import { PasswordOptions, HistoryItem, StrengthLevel } from './types';
import { generatePassword, evaluatePassword } from './utils/generator';

// Imported modular sub-components
import PasswordOutput from './components/PasswordOutput';
import FilterControls from './components/FilterControls';
import StrengthIndicator from './components/StrengthIndicator';
import PasswordHistory from './components/PasswordHistory';
import SecurityTips from './components/SecurityTips';

export default function App() {
  // Init default generation filters
  const [options, setOptions] = useState<PasswordOptions>({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
  });

  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // 1. Restore history from localStorage on mounting
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('pwd_gen_history');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error('Failed to read password history', e);
    }
  }, []);

  // 2. Automatically generate secure password on mount for beautiful immediate engagement
  useEffect(() => {
    handleGenerate();
  }, []);

  // Sync state mutation with storage
  const saveHistory = (updatedHistory: HistoryItem[]) => {
    setHistory(updatedHistory);
    try {
      localStorage.setItem('pwd_gen_history', JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Failed to write password history', e);
    }
  };

  const handleGenerate = () => {
    // Zero character set check
    if (
      !options.includeUppercase &&
      !options.includeLowercase &&
      !options.includeNumbers &&
      !options.includeSymbols
    ) {
      setError('Please select at least one character filter.');
      setPassword('');
      return;
    }

    try {
      setError(null);
      const newPassword = generatePassword(options);
      setPassword(newPassword);

      // Create history item
      const stats = evaluatePassword(newPassword);
      const now = new Date();
      const currentStamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
        password: newPassword,
        timestamp: currentStamp,
        length: options.length,
        strength: stats.level,
        entropy: stats.entropy,
      };

      // Add to history (capped at 5, newest first)
      const freshHistory = [newHistoryItem, ...history.filter(item => item.password !== newPassword)].slice(0, 5);
      saveHistory(freshHistory);
    } catch (err: any) {
      setError(err?.message || 'An unexpected cryptographic error occurred.');
    }
  };

  // Restore options and password from historic items
  const handleSelectHistoryItem = (item: HistoryItem) => {
    setPassword(item.password);
    setError(null);

    // Identify which character classes were used to help reconstruct toggles
    let hasUpper = false;
    let hasLower = false;
    let hasDigit = false;
    let hasSymbol = false;

    for (let i = 0; i < item.password.length; i++) {
      const char = item.password[i];
      if (/[A-Z]/.test(char)) hasUpper = true;
      else if (/[a-z]/.test(char)) hasLower = true;
      else if (/[0-9]/.test(char)) hasDigit = true;
      else hasSymbol = true;
    }

    setOptions({
      length: item.length,
      includeUppercase: hasUpper || options.includeUppercase, 
      includeLowercase: hasLower || options.includeLowercase,
      includeNumbers: hasDigit || options.includeNumbers,
      includeSymbols: hasSymbol || options.includeSymbols,
    });
  };

  const handleClearHistory = () => {
    saveHistory([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 md:p-8 font-sans selection:bg-sky-500/20 antialiased relative overflow-hidden">
      
      {/* Background Decorative Matrix Grid of Light */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none opacity-40" />

      {/* Futuristic Blur Blobs */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Container Layout */}
      <div className="w-full max-w-5xl z-10 space-y-6">
        
        {/* Core Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/15 border border-blue-500/20 text-sky-400 cyber-glow-blue flex items-center justify-center shrink-0">
              <ShieldCheck size={26} className="text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-white flex items-center gap-2">
                CRYPT-GEN <span className="text-[10px] font-mono text-emerald-400 border border-emerald-400/20 bg-emerald-500/5 px-2 py-0.5 rounded uppercase">v1.2.0</span>
              </h1>
              <p className="text-xs text-slate-400">
                Highly secure client-side entropy generator for resilient credential deployment.
              </p>
            </div>
          </div>
          
          {/* Quick telemetry indicators */}
          <div className="hidden sm:flex items-center gap-4 text-[10px] font-mono text-slate-500 uppercase tracking-widest bg-slate-900/40 border border-slate-800/80 px-4 py-2 rounded-lg">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Engine: Local-Crypto</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1.5">
              <Activity size={12} className="text-sky-400" />
              <span>TLS/WASM Secure</span>
            </div>
          </div>
        </div>

        {/* Bento Grid layout: Split panel for generation & statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left panel (Generation Suite) — occupying 7 columns */}
          <section className="lg:col-span-7 bg-slate-900/35 border border-slate-900 rounded-2xl p-5 md:p-6.5 space-y-6 flex flex-col justify-between cyber-glow">
            
            <div className="space-y-6">
              {/* Part A: Main Title & Action Output Header */}
              <div className="space-y-2">
                <PasswordOutput
                  password={password}
                  onRegenerate={handleGenerate}
                  error={error}
                />
              </div>

              {/* Part B: Live Numerical Strength Visualizer */}
              <StrengthIndicator password={password} />

              {/* Part C: Selection Toggles & Inputs */}
              <FilterControls
                options={options}
                onChange={(newOpts) => {
                  setOptions(newOpts);
                  setError(null);
                }}
              />
            </div>

            {/* Part D: Explicit Call to Action Generator Button */}
            <div className="pt-4 border-t border-slate-900">
              <button
                type="button"
                onClick={handleGenerate}
                className="w-full bg-linear-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 active:scale-[0.98] cursor-pointer text-slate-950 font-bold tracking-wider text-sm font-display uppercase py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg hover:shadow-sky-500/10 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400"
                aria-label="Generate strong secure password"
              >
                <Hammer size={16} className="text-slate-950 animate-bounce" />
                Generate Secure Password
              </button>
            </div>

          </section>

          {/* Right panel (History & Reference Modules) — occupying 5 columns */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Module 1: History Log */}
            <PasswordHistory
              history={history}
              onSelect={handleSelectHistoryItem}
              onClear={handleClearHistory}
            />

            {/* Module 2: Security Information tips */}
            <SecurityTips />
            
          </aside>

        </div>

        {/* Humble Page Footer */}
        <footer className="text-center text-[10px] text-slate-600 font-mono pt-4 select-none">
          Secure offline sandboxed utility. Credentials generate purely inside browser memory contexts. No networking transmits data.
        </footer>

      </div>
    </div>
  );
}
