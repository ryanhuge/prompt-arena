import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { storage } from '@/lib/storage.ts';
import { generateSession, saveSession } from '@/lib/wordbank.ts';
import { MODEL_OPTIONS, getPlatformLabel, getPlatformColor } from '@/lib/models.ts';
import type { AIPlatform, StoredAPIKeys } from '@/types/index.ts';

const platforms: AIPlatform[] = ['gemini', 'anthropic', 'openai'];

const platformKeyLinks: Record<AIPlatform, string> = {
  gemini: 'aistudio.google.com',
  anthropic: 'console.anthropic.com',
  openai: 'platform.openai.com',
};

export default function Setup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const finished = searchParams.get('finished') === 'true';
  const [keys, setKeys] = useState<StoredAPIKeys>({});
  const [selectedPlatform, setSelectedPlatform] = useState<AIPlatform>('gemini');
  const [selectedModel, setSelectedModel] = useState('');
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const finalScore = finished ? storage.getTotalScore() : 0;

  useEffect(() => {
    const saved = storage.getAPIKeys();
    setKeys(saved);
    const model = storage.getSelectedModel();
    if (model) {
      setSelectedPlatform(model.platform);
      setSelectedModel(model.model);
    } else {
      setSelectedModel(MODEL_OPTIONS[0].model);
    }
  }, []);

  const availableModels = MODEL_OPTIONS.filter((m) => m.platform === selectedPlatform);
  const currentKey = keys[selectedPlatform] || '';
  const canStart = !!currentKey && !!selectedModel;

  function handleKeyChange(platform: AIPlatform, value: string) {
    const updated = { ...keys, [platform]: value };
    setKeys(updated);
    storage.setAPIKeys(updated);
  }

  function handleStart() {
    if (!canStart) return;
    storage.setSelectedModel({
      platform: selectedPlatform,
      apiKey: currentKey,
      model: selectedModel,
    });
    storage.setTotalScore(0);
    storage.setPerfects(0);
    // 每次開局隨機產生新的關卡組合
    const session = generateSession();
    saveSession(session);
    navigate('/game/1');
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-lg w-full space-y-8"
      >
        {/* 標題 */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-black tracking-tight">
            Prompt<span className="text-neutral-500">Arena</span>
          </h1>
          <p className="text-neutral-400 text-sm">
            {finished ? '挑戰結束！' : '設定你的 AI 平台與 API Key，開始挑戰'}
          </p>
        </div>

        {/* 結算畫面 */}
        {finished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-6 rounded-xl border border-neutral-800 bg-neutral-900/50 text-center space-y-3"
          >
            <p className="text-neutral-300 text-lg font-bold">恭喜完成所有關卡！</p>
            <p className="text-4xl font-black text-yellow-400">{finalScore.toLocaleString()}</p>
            <p className="text-neutral-500 text-xs">最終總分</p>
          </motion.div>
        )}

        {/* 平台選擇 */}
        <div className="space-y-3">
          <label className="text-xs text-neutral-500 tracking-widest uppercase">
            選擇 AI 平台
          </label>
          <div className="grid grid-cols-3 gap-2">
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setSelectedPlatform(p);
                  const models = MODEL_OPTIONS.filter((m) => m.platform === p);
                  setSelectedModel(models[0]?.model || '');
                }}
                className={`px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${
                  selectedPlatform === p
                    ? 'border-white/30 bg-neutral-800 text-white'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <span
                  className="inline-block w-2 h-2 rounded-full mr-1.5"
                  style={{ backgroundColor: getPlatformColor(p) }}
                />
                {getPlatformLabel(p)}
              </button>
            ))}
          </div>
        </div>

        {/* API Key 輸入 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-neutral-500 tracking-widest uppercase">
              {getPlatformLabel(selectedPlatform)} API Key
            </label>
            <a
              href={`https://${platformKeyLinks[selectedPlatform]}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-neutral-500 hover:text-neutral-300 transition-colors"
            >
              取得 Key →
            </a>
          </div>
          <div className="relative">
            <input
              type={showKey[selectedPlatform] ? 'text' : 'password'}
              value={currentKey}
              onChange={(e) => handleKeyChange(selectedPlatform, e.target.value)}
              placeholder={`貼上你的 ${getPlatformLabel(selectedPlatform)} API Key`}
              className="w-full px-4 py-3 bg-neutral-900 border border-neutral-700 rounded-xl
                         text-neutral-100 placeholder-neutral-600 text-sm
                         focus:outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500
                         transition-colors"
            />
            <button
              type="button"
              onClick={() =>
                setShowKey((s) => ({ ...s, [selectedPlatform]: !s[selectedPlatform] }))
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 hover:text-neutral-300"
            >
              {showKey[selectedPlatform] ? '隱藏' : '顯示'}
            </button>
          </div>
          <p className="text-[11px] text-neutral-600">
            Key 僅存在你的瀏覽器 localStorage，不會上傳任何伺服器
          </p>
        </div>

        {/* 模型選擇 */}
        <div className="space-y-2">
          <label className="text-xs text-neutral-500 tracking-widest uppercase">
            選擇模型
          </label>
          <div className="grid grid-cols-2 gap-2">
            {availableModels.map((m) => (
              <button
                key={m.model}
                onClick={() => setSelectedModel(m.model)}
                className={`px-3 py-2.5 rounded-xl border text-sm transition-all duration-150 ${
                  selectedModel === m.model
                    ? 'border-white/30 bg-neutral-800 text-white'
                    : 'border-neutral-800 bg-neutral-900/50 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* 已設定的其他平台 Key */}
        {platforms.filter((p) => p !== selectedPlatform && keys[p]).length > 0 && (
          <div className="text-xs text-neutral-600">
            已設定：
            {platforms
              .filter((p) => p !== selectedPlatform && keys[p])
              .map((p) => getPlatformLabel(p))
              .join('、')}
          </div>
        )}

        {/* 開始按鈕 */}
        <motion.button
          whileHover={canStart ? { scale: 1.02 } : {}}
          whileTap={canStart ? { scale: 0.98 } : {}}
          onClick={handleStart}
          disabled={!canStart}
          className={`w-full py-3.5 font-bold text-lg rounded-xl transition-all duration-150 ${
            canStart
              ? 'bg-white text-black hover:bg-neutral-200 cursor-pointer'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
          }`}
        >
          {canStart ? (finished ? '再玩一次' : '開始挑戰') : '請先輸入 API Key'}
        </motion.button>

        <p className="text-[10px] text-neutral-600 text-center">
          Powered by Gemini / Claude / GPT · 訓練你的 AI 溝通力
        </p>
      </motion.div>
    </div>
  );
}
