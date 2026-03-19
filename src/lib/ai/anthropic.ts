import Anthropic from '@anthropic-ai/sdk';
import type { AIConfig, AIGuessResult } from '@/types/index.ts';
import { parseAIResponse } from './index.ts';

export async function callAnthropic(
  config: AIConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<AIGuessResult> {
  const client = new Anthropic({
    apiKey: config.apiKey,
    dangerouslyAllowBrowser: true,
  });

  const message = await client.messages.create({
    model: config.model,
    max_tokens: 256,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const rawText = message.content[0].type === 'text' ? message.content[0].text : '';
  return parseAIResponse(rawText);
}
