import React from 'react';
import { ShieldCheck, ShieldAlert, KeyRound, Timer, Shield } from 'lucide-react';
import { motion } from 'motion/react';
import { evaluatePassword } from '../utils/generator';

interface StrengthIndicatorProps {
  password: string;
}

export default function StrengthIndicator({ password }: StrengthIndicatorProps) {
  const metrics = evaluatePassword(password);
  const { level, score, entropy, crackTimeText, feedback } = metrics;

  // Visual options depending on strength category
  const levelsConfig = {
    weak: {
      color: 'bg-red-500',
      text: 'Weak Depth',
      textColor: 'text-red-400',
      borderColor: 'border-red-500/30',
      bgColor: 'bg-red-950/10',
      icon: ShieldAlert,
      message: 'Fragile. Highly susceptible to simple dictionaries and dictionary attacks.'
    },
    medium: {
      color: 'bg-amber-500',
      text: 'Medium Depth',
      textColor: 'text-amber-400',
      borderColor: 'border-amber-500/30',
      bgColor: 'bg-amber-950/10',
      icon: KeyRound,
      message: 'Moderate safety. Safe for non-critical local accounts but avoid for banking or emails.'
    },
    strong: {
      color: 'bg-emerald-500',
      text: 'Secure Depth',
      textColor: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      bgColor: 'bg-emerald-950/10',
      icon: ShieldCheck,
      message: 'Robust. Maximum combinatorial hardness. Immune to standard brute force.'
    },
  };

  const currentOption = levelsConfig[level];
  const IconComponent = password ? currentOption.icon : Shield;

  return (
    <div className={`p-4 rounded-xl border transition-all duration-300 ${
      password ? `${currentOption.borderColor} ${currentOption.bgColor}` : 'border-slate-800 bg-slate-900/35'
    }`}>
      {/* Top Telemetry Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <IconComponent size={18} className={password ? currentOption.textColor : 'text-slate-500'} />
            <h4 className={`text-sm font-semibold tracking-wide ${password ? currentOption.textColor : 'text-slate-400'}`}>
              {password ? currentOption.text : 'Strength Metrics'}
            </h4>
          </div>
          
          <p className="text-xs text-slate-400 leading-normal max-w-sm">
            {password ? currentOption.message : 'Visual cryptographic calculation of entropy and hardness.'}
          </p>
        </div>

        {/* Live Entropy Badge */}
        {password && (
          <div className="text-right">
            <span className="text-[10px] uppercase font-semibold text-slate-500 tracking-wider block">Entropy</span>
            <span className="font-mono text-sm font-bold text-slate-300">{entropy} <span className="text-xs text-slate-500 font-normal">bits</span></span>
          </div>
        )}
      </div>

      {/* Visual Progress Bar */}
      {password && (
        <div className="mt-4 space-y-2">
          <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden flex p-[1px] border border-slate-800/40">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${score}%` }}
              transition={{ ease: 'easeOut', duration: 0.4 }}
              className={`h-full rounded-full ${currentOption.color}`}
            />
          </div>
          
          {/* Sub-scale ticks for visual aesthetic */}
          <div className="flex justify-between text-[9px] text-slate-500 font-mono tracking-widest uppercase px-0.5">
            <span>Critical</span>
            <span>Standard</span>
            <span>Cryptographic</span>
          </div>
        </div>
      )}

      {/* Grid of Estimates: Crack Time & Tips */}
      {password && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4 pt-3.5 border-t border-slate-800/50">
          
          {/* Crack Time Indicator */}
          <div className="space-y-1 bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/30">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              <Timer size={12} className="text-slate-400" />
              Brute-Force Hardness
            </div>
            <p className="text-xs font-semibold text-sky-400 font-mono leading-relaxed truncate" title={crackTimeText}>
              {crackTimeText}
            </p>
            <p className="text-[9px] text-slate-500">at 100 Billion guesses/sec</p>
          </div>

          {/* Feedback/Suggestions List */}
          <div className="space-y-1 text-xs">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">Recommendation</span>
            <ul className="space-y-1">
              {feedback.map((tip, idx) => (
                <li key={idx} className="text-slate-300 flex items-start gap-1.5 text-xs select-none">
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${currentOption.color}`} />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      )}
    </div>
  );
}
