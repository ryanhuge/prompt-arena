// AI 平台
export type AIPlatform = 'gemini' | 'anthropic' | 'openai';

// AI 設定
export interface AIConfig {
  platform: AIPlatform;
  apiKey: string;
  model: string;
}

// AI 角色
export type AICharacterName = 'ARIA' | 'VERO' | 'KAEL' | 'ORIN';

export interface AICharacter {
  name: AICharacterName;
  shape: string;
  color: string;
  colorHex: string;
  personality: string;
  typingSpeed: number;
  systemPrompt: string;
  levelRange: [number, number];
}

// 難度
export type Difficulty = 'easy' | 'medium' | 'hard' | 'hell';

// 詞庫（詞池模式，不綁定固定關卡）
export interface WordEntry {
  id: string;
  word: string;
  difficulty: Difficulty;
  forbidden: string[];
}

// 一局遊戲的關卡結構
export interface GameSession {
  words: WordEntry[];  // 已排序的關卡詞彙列表
  totalLevels: number;
}

// AI 猜測結果
export interface AIGuessResult {
  guess: string;
  reasoning: string;
}

// 遊戲回應
export interface GuessResponse {
  guess: string;
  isCorrect: boolean;
  reasoning: string;
  score: number;
}

// 儲存的 API Keys
export interface StoredAPIKeys {
  gemini?: string;
  anthropic?: string;
  openai?: string;
}

// 模型選項
export interface ModelOption {
  platform: AIPlatform;
  model: string;
  label: string;
}
