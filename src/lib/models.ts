import type { ModelOption } from '@/types/index.ts';

export const MODEL_OPTIONS: ModelOption[] = [
  // Google Gemini
  { platform: 'gemini', model: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
  { platform: 'gemini', model: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
  // Anthropic
  { platform: 'anthropic', model: 'claude-sonnet-4-5-20250929', label: 'Claude Sonnet 4.5' },
  { platform: 'anthropic', model: 'claude-haiku-4-5-20251001', label: 'Claude Haiku 4.5' },
  // OpenAI
  { platform: 'openai', model: 'gpt-4o', label: 'GPT-4o' },
  { platform: 'openai', model: 'gpt-4o-mini', label: 'GPT-4o Mini' },
];

export function getPlatformLabel(platform: string): string {
  const labels: Record<string, string> = {
    gemini: 'Google Gemini',
    anthropic: 'Anthropic Claude',
    openai: 'OpenAI',
  };
  return labels[platform] || platform;
}

export function getPlatformColor(platform: string): string {
  const colors: Record<string, string> = {
    gemini: '#4285f4',
    anthropic: '#d4a574',
    openai: '#10a37f',
  };
  return colors[platform] || '#888';
}
