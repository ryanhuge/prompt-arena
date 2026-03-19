import { useState } from 'react';
import { storage } from '@/lib/storage.ts';
import { MODEL_OPTIONS, getPlatformColor } from '@/lib/models.ts';
import type { AIConfig } from '@/types/index.ts';

interface ModelSelectorProps {
  currentConfig: AIConfig;
  onChange: (config: AIConfig) => void;
}

export default function ModelSelector({ currentConfig, onChange }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const keys = storage.getAPIKeys();

  // 只顯示有 Key 的平台模型
  const availableModels = MODEL_OPTIONS.filter((m) => !!keys[m.platform]);
  const currentLabel = MODEL_OPTIONS.find((m) => m.model === currentConfig.model)?.label || currentConfig.model;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 text-xs border border-neutral-700 rounded-lg
                   text-neutral-400 hover:text-neutral-200 hover:border-neutral-600 transition-colors"
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: getPlatformColor(currentConfig.platform) }}
        />
        {currentLabel}
        <span className="text-neutral-600">▾</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1 right-0 z-20 min-w-[180px] p-1 bg-neutral-900 border border-neutral-700 rounded-xl shadow-lg">
            {availableModels.map((m) => (
              <button
                key={m.model}
                onClick={() => {
                  const newConfig: AIConfig = {
                    platform: m.platform,
                    apiKey: keys[m.platform] || '',
                    model: m.model,
                  };
                  onChange(newConfig);
                  storage.setSelectedModel(newConfig);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs rounded-lg transition-colors ${
                  m.model === currentConfig.model
                    ? 'bg-neutral-800 text-white'
                    : 'text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: getPlatformColor(m.platform) }}
                />
                {m.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
