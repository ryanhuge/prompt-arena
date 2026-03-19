import type { AIConfig, AIGuessResult, AICharacterName, Difficulty } from '@/types/index.ts';
import { AI_CHARACTERS } from '@/lib/characters.ts';
import { callGemini } from './gemini.ts';
import { callAnthropic } from './anthropic.ts';
import { callOpenAI } from './openai.ts';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '入門',
  medium: '進階',
  hard: '困難',
  hell: '地獄',
};

export function buildUserPrompt(
  description: string,
  difficulty: Difficulty,
  attemptNumber: number,
): string {
  return `目標難度：${DIFFICULTY_LABELS[difficulty]}
玩家描述：${description}
這是第 ${attemptNumber} 次嘗試。

請猜出玩家心中的詞彙。`;
}

export function getSystemPrompt(character: AICharacterName): string {
  return AI_CHARACTERS[character].systemPrompt;
}

export function parseAIResponse(rawText: string): AIGuessResult {
  try {
    // 嘗試提取 JSON
    const cleaned = rawText.replace(/```json|```/g, '').trim();
    const jsonMatch = cleaned.match(/\{[\s\S]*?\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        guess: parsed.guess || '',
        reasoning: parsed.reasoning || '',
      };
    }
  } catch {
    // 忽略解析錯誤
  }
  return { guess: rawText.trim(), reasoning: '' };
}

export async function callAI(
  config: AIConfig,
  description: string,
  difficulty: Difficulty,
  attemptNumber: number,
  aiCharacter: AICharacterName,
): Promise<AIGuessResult> {
  const systemPrompt = getSystemPrompt(aiCharacter);
  const userPrompt = buildUserPrompt(description, difficulty, attemptNumber);

  switch (config.platform) {
    case 'gemini':
      return callGemini(config, systemPrompt, userPrompt);
    case 'anthropic':
      return callAnthropic(config, systemPrompt, userPrompt);
    case 'openai':
      return callOpenAI(config, systemPrompt, userPrompt);
  }
}
