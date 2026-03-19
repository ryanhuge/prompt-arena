import OpenAI from 'openai';
import type { AIConfig, AIGuessResult } from '@/types/index.ts';
import { parseAIResponse } from './index.ts';

export async function callOpenAI(
  config: AIConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<AIGuessResult> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const completion = await client.chat.completions.create({
    model: config.model,
    max_tokens: 256,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
  });

  const rawText = completion.choices[0]?.message?.content || '';
  return parseAIResponse(rawText);
}
