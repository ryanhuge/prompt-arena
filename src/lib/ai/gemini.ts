import { GoogleGenerativeAI } from '@google/generative-ai';
import type { AIConfig, AIGuessResult } from '@/types/index.ts';
import { parseAIResponse } from './index.ts';

export async function callGemini(
  config: AIConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<AIGuessResult> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({
    model: config.model,
    systemInstruction: systemPrompt,
  });

  const result = await model.generateContent(userPrompt);
  const text = result.response.text();
  return parseAIResponse(text);
}
