import { PasswordOptions, StrengthLevel } from '../types';

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

/**
 * Generates a strong random password based on options.
 * Ensures at least one character from each active type is included.
 */
export function generatePassword(options: PasswordOptions): string {
  const { length, includeUppercase, includeLowercase, includeNumbers, includeSymbols } = options;

  let activePools: { characters: string; key: keyof typeof CHAR_SETS }[] = [];
  if (includeUppercase) activePools.push({ characters: CHAR_SETS.uppercase, key: 'uppercase' });
  if (includeLowercase) activePools.push({ characters: CHAR_SETS.lowercase, key: 'lowercase' });
  if (includeNumbers) activePools.push({ characters: CHAR_SETS.numbers, key: 'numbers' });
  if (includeSymbols) activePools.push({ characters: CHAR_SETS.symbols, key: 'symbols' });

  if (activePools.length === 0) {
    throw new Error('Please select at least one character set.');
  }

  const guaranteedChars: string[] = [];
  let combinedPool = '';

  // 1. Core requirement: take 1 from each checked pool to guarantee diversity
  activePools.forEach((pool) => {
    const randomIndex = Math.floor(Math.random() * pool.characters.length);
    guaranteedChars.push(pool.characters[randomIndex]);
    combinedPool += pool.characters;
  });

  const remainingLength = length - guaranteedChars.length;
  const remainingChars: string[] = [];

  // 2. Fill the rest of the password length from the combined active pool
  for (let i = 0; i < remainingLength; i++) {
    const randomIndex = Math.floor(Math.random() * combinedPool.length);
    remainingChars.push(combinedPool[randomIndex]);
  }

  // 3. Shake and shuffle combined characters to avoid predictable ordering
  const finalArray = [...guaranteedChars, ...remainingChars];
  for (let i = finalArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [finalArray[i], finalArray[j]] = [finalArray[j], finalArray[i]];
  }

  return finalArray.join('');
}

/**
 * Calculates visual strength metrics, bits of entropy, and crack descriptions.
 */
export interface StrengthMetrics {
  level: StrengthLevel;
  score: number; // 0 to 100 for visual meter
  entropy: number; // bits of entropy
  crackTimeText: string;
  feedback: string[];
}

export function evaluatePassword(password: string): StrengthMetrics {
  if (!password) {
    return {
      level: 'weak',
      score: 0,
      entropy: 0,
      crackTimeText: 'N/A',
      feedback: ['Enter a password or click Generate.'],
    };
  }

  const len = password.length;
  
  // Calculate character pool size in the actual password
  let poolSize = 0;
  let hasUpper = false;
  let hasLower = false;
  let hasDigit = false;
  let hasSymbol = false;

  for (let i = 0; i < len; i++) {
    const char = password[i];
    if (/[A-Z]/.test(char)) hasUpper = true;
    else if (/[a-z]/.test(char)) hasLower = true;
    else if (/[0-9]/.test(char)) hasDigit = true;
    else hasSymbol = true; // symbols
  }

  if (hasUpper) poolSize += 26;
  if (hasLower) poolSize += 26;
  if (hasDigit) poolSize += 10;
  if (hasSymbol) poolSize += 26; // approx

  // Standard safe pool default if somehow 0
  if (poolSize === 0) poolSize = 10;

  // Shannon Entropy: H = L * log2(N)
  const entropy = Math.round(len * Math.log2(poolSize));

  let level: StrengthLevel = 'weak';
  let score = 0;
  
  // Custom score out of 100 based on length, entropy, and character pool
  // Under 40 bits: Weak. 40-70: Medium. >70: Strong
  if (entropy < 40) {
    level = 'weak';
    score = Math.min(33, Math.round((entropy / 40) * 33));
  } else if (entropy >= 40 && entropy < 65) {
    level = 'medium';
    score = Math.min(66, 33 + Math.round(((entropy - 40) / 25) * 33));
  } else {
    level = 'strong';
    score = Math.min(100, 66 + Math.round(((entropy - 65) / 60) * 34));
  }

  // Generate actionable tips/feedback
  const feedback: string[] = [];
  if (len < 12) {
    feedback.push('Increase length to 12+ characters for robust safety.');
  }
  const categoryCount = [hasUpper, hasLower, hasDigit, hasSymbol].filter(Boolean).length;
  if (categoryCount < 3) {
    feedback.push('Incorporate more character sets (numbers, symbols, casing).');
  }
  if (feedback.length === 0) {
    feedback.push('Outstanding entropy. High defense against offline brute-force.');
  }

  // Calculate Crack Time Text assuming 100 Billion (10^11) guesses per second
  // Average attempts required is (N^L) / 2.
  const numericCombinations = Math.pow(poolSize, len);
  const secondsToCrack = numericCombinations / (2 * 100 * 1000 * 1000 * 1000);

  let crackTimeText = '';
  if (secondsToCrack < 1) {
    crackTimeText = 'Instantaneous';
  } else if (secondsToCrack < 60) {
    crackTimeText = `${Math.round(secondsToCrack)} seconds`;
  } else if (secondsToCrack < 3600) {
    crackTimeText = `${Math.round(secondsToCrack / 60)} minutes`;
  } else if (secondsToCrack < 86400) {
    crackTimeText = `${Math.round(secondsToCrack / 3600)} hours`;
  } else if (secondsToCrack < 31536000) {
    crackTimeText = `${Math.round(secondsToCrack / 86400)} days`;
  } else if (secondsToCrack < 31536000 * 100) {
    crackTimeText = `${Math.round(secondsToCrack / 31536000)} years`;
  } else if (secondsToCrack < 31536000 * 1000000) {
    crackTimeText = `${Math.round(secondsToCrack / (31536000 * 1000))} thousand years`;
  } else if (secondsToCrack < 31536000 * 1000000000) {
    crackTimeText = `${Math.round(secondsToCrack / (31536000 * 1000000))} million years`;
  } else {
    crackTimeText = 'Centuries of epochs';
  }

  return {
    level,
    score,
    entropy,
    crackTimeText,
    feedback,
  };
}
