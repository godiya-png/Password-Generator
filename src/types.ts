export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
}

export type StrengthLevel = 'weak' | 'medium' | 'strong';

export interface HistoryItem {
  id: string;
  password: string;
  timestamp: string;
  length: number;
  strength: StrengthLevel;
  entropy: number;
}

export interface SecurityTip {
  id: string;
  title: string;
  description: string;
  category: 'strength' | 'hygiene' | 'storage';
}
