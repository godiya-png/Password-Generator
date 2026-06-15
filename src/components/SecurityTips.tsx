import React, { useState } from 'react';
import { BookOpen, ChevronRight, Lightbulb, Lock, HelpCircle, ShieldX } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SecurityTip } from '../types';

export default function SecurityTips() {
  const [expandedId, setExpandedId] = useState<string | null>('tip-1');

  const tips: SecurityTip[] = [
    {
      id: 'tip-1',
      title: 'Prioritize Password Length Over Complexity',
      description: 'While mixing capitals, numbers, and symbols is crucial, length plays an exponentially larger role in cryptographic security. A 16-character password of purely lowercased letters is far harder to crack than an 8-character highly complex one.',
      category: 'strength',
    },
    {
      id: 'tip-2',
      title: 'Adopt the Diceware Passphrase Model',
      description: 'Instead of choosing random garbled characters which are impossible to memorize (e.g. "k9!$mF9p"), chain together 4-6 random words into a passphrase (e.g. "correct-horse-battery-staple"). They are memorable to humans but boast incredible entropy.',
      category: 'hygiene',
    },
    {
      id: 'tip-3',
      title: 'Abstain from Password Recycling',
      description: 'Credstuffing attacks occur when attackers acquire old database dumps from lesser-secured forums and script the credentials into banking or primary email nodes. Each account MUST have a uniquely generated password.',
      category: 'hygiene',
    },
    {
      id: 'tip-4',
      title: 'Consolidate inside a Password Manager',
      description: 'Never write passwords on sticky notes or plaintext text files on your desktop. Utilize locally encrypted password vaults or zero-knowledge-proof cloud sync utilities to manage autofills and safely log complex strings.',
      category: 'storage',
    },
  ];

  const categoryIcons = {
    strength: BookOpen,
    hygiene: ShieldX,
    storage: Lock,
  };

  const handleToggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4.5 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Lightbulb size={16} className="text-amber-400" />
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Cryptographic Safety Tips
        </h4>
      </div>

      {/* Accordion List */}
      <div className="space-y-2">
        {tips.map((tip) => {
          const isExpanded = expandedId === tip.id;
          const CategoryIcon = categoryIcons[tip.category] || HelpCircle;

          return (
            <div
              key={tip.id}
              className={`rounded-lg border transition-all duration-200 overflow-hidden ${
                isExpanded
                  ? 'border-blue-500/30 bg-slate-950/60'
                  : 'border-slate-800 bg-slate-950/20 hover:border-slate-700/60'
              }`}
            >
              {/* Expandable trigger row */}
              <button
                type="button"
                onClick={() => handleToggle(tip.id)}
                className="w-full flex items-center justify-between p-3 focus:outline-none"
                aria-expanded={isExpanded}
                aria-controls={`tip-content-${tip.id}`}
              >
                <div className="flex items-center gap-2.5 text-left pr-2">
                  <CategoryIcon size={14} className={isExpanded ? 'text-sky-400' : 'text-slate-500'} />
                  <span className={`text-xs font-medium transition-all ${isExpanded ? 'text-sky-300' : 'text-slate-300 group-hover:text-slate-200'}`}>
                    {tip.title}
                  </span>
                </div>
                
                {/* Rotating arrow */}
                <motion.div
                  animate={{ rotate: isExpanded ? 90 : 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="text-slate-500 shrink-0"
                >
                  <ChevronRight size={14} />
                </motion.div>
              </button>

              {/* Explanatory description text */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    id={`tip-content-${tip.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  >
                    <div className="p-3 pt-0 border-t border-slate-800/40 text-xs text-slate-400 leading-relaxed font-sans">
                      {tip.description}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
