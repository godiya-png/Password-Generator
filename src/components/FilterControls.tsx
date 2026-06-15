import React from 'react';
import { PasswordOptions } from '../types';

interface FilterControlsProps {
  options: PasswordOptions;
  onChange: (options: PasswordOptions) => void;
}

export default function FilterControls({ options, onChange }: FilterControlsProps) {
  const handleLengthChange = (val: number) => {
    // Restrict within requested bounds (4 to 50)
    const clampedVal = Math.max(4, Math.min(50, isNaN(val) ? 4 : val));
    onChange({ ...options, length: clampedVal });
  };

  const toggleOption = (key: keyof Omit<PasswordOptions, 'length'>) => {
    onChange({
      ...options,
      [key]: !options[key],
    });
  };

  const characterCategories = [
    {
      key: 'includeUppercase' as const,
      label: 'Uppercase Letters',
      preview: 'A-Z (e.g. AMK, QPW)',
      description: 'Capitalized alphabetical characters',
    },
    {
      key: 'includeLowercase' as const,
      label: 'Lowercase Letters',
      preview: 'a-z (e.g. dfg, xzb)',
      description: 'Standard alphabetical lettering',
    },
    {
      key: 'includeNumbers' as const,
      label: 'Numeric Core',
      preview: '0-9 (e.g. 529, 107)',
      description: 'Numbers for secure alignment',
    },
    {
      key: 'includeSymbols' as const,
      label: 'Special Characters',
      preview: '!@#$%^&*()_+... (e.g. &*$, %_#)',
      description: 'Symbols to disrupt brute force',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Synchronized Length Slider & Numeric Input */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="length-slider" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Password Length
          </label>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-mono">Bound: 4-50</span>
            <input
              type="number"
              min={4}
              max={50}
              value={options.length}
              onChange={(e) => handleLengthChange(parseInt(e.target.value, 10))}
              className="w-14 text-center font-mono text-sm bg-slate-900 border border-slate-700/80 rounded-md py-1 text-sky-400 focus:outline-none focus:ring-1 focus:ring-sky-500 focus:border-sky-500"
              aria-label="Direct password length value selection"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <input
            id="length-slider"
            type="range"
            min={4}
            max={50}
            value={options.length}
            onChange={(e) => handleLengthChange(parseInt(e.target.value, 10))}
            className="flex-1 accent-sky-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg outline-none"
          />
        </div>
      </div>

      {/* Grid of Character Toggles */}
      <div className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
          Cryptographic Character Filters
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Password generation options">
          {characterCategories.map((type) => {
            const isActive = options[type.key];
            return (
              <button
                key={type.key}
                type="button"
                onClick={() => toggleOption(type.key)}
                className={`relative flex flex-col justify-start text-left p-3.5 rounded-xl border text-slate-200 transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer ${
                  isActive
                    ? 'bg-blue-950/20 border-sky-500/70 cyber-glow-blue'
                    : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/40 hover:border-slate-700'
                }`}
                aria-checked={isActive}
                role="checkbox"
              >
                {/* Checkbox Icon inside container */}
                <div className="flex items-center justify-between w-full mb-1">
                  <span className={`font-semibold text-sm transition-all ${isActive ? 'text-sky-300' : 'text-slate-300'}`}>
                    {type.label}
                  </span>
                  
                  {/* Visual Indicator of Checkbox */}
                  <div
                    className={`w-[18px] h-[18px] rounded flex items-center justify-center transition-all border ${
                      isActive
                        ? 'bg-sky-500 border-sky-400 text-slate-950'
                        : 'bg-slate-950 border-slate-700 group-hover:border-slate-500'
                    }`}
                  >
                    {isActive && (
                      <svg className="w-3.5 h-3.5 font-bold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-500 font-mono mt-0.5 tracking-tight truncate w-full">
                  {type.preview}
                </p>
                
                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
