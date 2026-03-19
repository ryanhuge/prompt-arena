import type { StoredAPIKeys, AIConfig } from '@/types/index.ts';

const KEYS = {
  API_KEYS: 'promptarena_api_keys',
  SELECTED_MODEL: 'promptarena_model',
  TOTAL_SCORE: 'promptarena_score',
  PERFECTS: 'promptarena_perfects',
};

export const storage = {
  // API Keys
  getAPIKeys(): StoredAPIKeys {
    try {
      return JSON.parse(localStorage.getItem(KEYS.API_KEYS) || '{}');
    } catch {
      return {};
    }
  },

  setAPIKeys(keys: StoredAPIKeys) {
    localStorage.setItem(KEYS.API_KEYS, JSON.stringify(keys));
  },

  // 選擇的模型
  getSelectedModel(): AIConfig | null {
    try {
      return JSON.parse(localStorage.getItem(KEYS.SELECTED_MODEL) || 'null');
    } catch {
      return null;
    }
  },

  setSelectedModel(config: AIConfig) {
    localStorage.setItem(KEYS.SELECTED_MODEL, JSON.stringify(config));
  },

  // 分數
  getTotalScore(): number {
    return Number(sessionStorage.getItem(KEYS.TOTAL_SCORE) || '0');
  },

  setTotalScore(score: number) {
    sessionStorage.setItem(KEYS.TOTAL_SCORE, String(score));
  },

  getPerfects(): number {
    return Number(sessionStorage.getItem(KEYS.PERFECTS) || '0');
  },

  setPerfects(count: number) {
    sessionStorage.setItem(KEYS.PERFECTS, String(count));
  },

  // 檢查是否已完成設定
  hasValidSetup(): boolean {
    const model = this.getSelectedModel();
    if (!model) return false;
    const keys = this.getAPIKeys();
    return !!keys[model.platform];
  },
};
