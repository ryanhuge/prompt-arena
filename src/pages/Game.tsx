import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import AIAvatar from '@/components/AIAvatar.tsx';
import TargetWord from '@/components/TargetWord.tsx';
import InputPanel from '@/components/InputPanel.tsx';
import TypewriterReply from '@/components/TypewriterReply.tsx';
import AttemptDots from '@/components/AttemptDots.tsx';
import ScoreHUD from '@/components/ScoreHUD.tsx';
import ModelSelector from '@/components/ModelSelector.tsx';
import { AI_CHARACTERS, getCharacterForLevel } from '@/lib/characters.ts';
import { containsForbiddenWord, checkGuessCorrect, loadSession, getWordForLevel } from '@/lib/wordbank.ts';
import { calculateScore } from '@/lib/scoring.ts';
import { callAI } from '@/lib/ai/index.ts';
import { storage } from '@/lib/storage.ts';
import type { WordEntry, AICharacterName, AIConfig, GuessResponse, GameSession } from '@/types/index.ts';

const MAX_ATTEMPTS = 5;

export default function Game() {
  const { level: levelStr } = useParams<{ level: string }>();
  const navigate = useNavigate();
  const level = Number(levelStr || '1');

  const [session, setSession] = useState<GameSession | null>(null);
  const [word, setWord] = useState<WordEntry | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [totalScore, setTotalScore] = useState(0);
  const [lastScoreGain, setLastScoreGain] = useState<number | null>(null);
  const [consecutivePerfects, setConsecutivePerfects] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [lastResponse, setLastResponse] = useState<GuessResponse | null>(null);
  const [gameStatus, setGameStatus] = useState<'playing' | 'correct' | 'failed'>('playing');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiCharacter, setAiCharacter] = useState<AICharacterName>('ARIA');
  const [transitioning, setTransitioning] = useState(false);
  const [aiConfig, setAiConfig] = useState<AIConfig | null>(null);

  // 載入設定 + session
  useEffect(() => {
    const config = storage.getSelectedModel();
    if (!config) {
      navigate('/');
      return;
    }
    setAiConfig(config);

    const s = loadSession();
    if (!s) {
      navigate('/');
      return;
    }
    setSession(s);
  }, [navigate]);

  // 載入當前關卡的詞彙
  useEffect(() => {
    if (!session) return;
    const found = getWordForLevel(session, level);
    if (!found) {
      navigate('/?finished=true');
      return;
    }
    setWord(found);
    setAiCharacter(getCharacterForLevel(level));
    setAttempts(0);
    setLastResponse(null);
    setGameStatus('playing');
    setErrorMsg(null);
    setIsRevealing(false);
  }, [level, session, navigate]);

  // 載入/儲存分數
  useEffect(() => {
    setTotalScore(storage.getTotalScore());
    setConsecutivePerfects(storage.getPerfects());
  }, []);

  useEffect(() => {
    storage.setTotalScore(totalScore);
  }, [totalScore]);

  useEffect(() => {
    storage.setPerfects(consecutivePerfects);
  }, [consecutivePerfects]);

  const maxLevel = session?.totalLevels ?? 0;

  const handleSubmit = useCallback(
    async (description: string) => {
      if (!word || !aiConfig || isThinking || gameStatus !== 'playing') return;

      const forbidden = containsForbiddenWord(description, word.word, word.forbidden);
      if (forbidden) {
        setErrorMsg(`描述中包含禁用詞「${forbidden}」，請修改後重試。`);
        return;
      }

      setErrorMsg(null);
      setIsThinking(true);
      setLastResponse(null);
      const currentAttempt = attempts + 1;
      setAttempts(currentAttempt);

      try {
        const result = await callAI(aiConfig, description, word.difficulty, currentAttempt, aiCharacter);

        const isCorrect = checkGuessCorrect(result.guess, word.word);
        const score = isCorrect ? calculateScore(word.difficulty, currentAttempt) : 0;

        const response: GuessResponse = {
          guess: result.guess,
          isCorrect,
          reasoning: result.reasoning,
          score,
        };

        setLastResponse(response);
        setIsThinking(false);

        if (isCorrect) {
          setGameStatus('correct');
          setTotalScore((s) => s + score);
          setLastScoreGain(score);
          if (currentAttempt === 1) {
            setConsecutivePerfects((p) => p + 1);
          } else {
            setConsecutivePerfects(0);
          }
          setTimeout(() => setIsRevealing(true), 800);
        } else {
          setIsShaking(true);
          setTimeout(() => setIsShaking(false), 300);
          if (currentAttempt >= MAX_ATTEMPTS) {
            setGameStatus('failed');
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : '未知錯誤';
        setErrorMsg(`AI 呼叫失敗：${message}`);
        setAttempts((a) => a - 1);
        setIsThinking(false);
      }
    },
    [word, aiConfig, isThinking, gameStatus, attempts, aiCharacter],
  );

  const handleNextLevel = useCallback(() => {
    if (level >= maxLevel) {
      navigate('/?finished=true');
      return;
    }
    setTransitioning(true);
    setTimeout(() => {
      navigate(`/game/${level + 1}`);
      setTransitioning(false);
    }, 350);
  }, [level, maxLevel, navigate]);

  const handleSkip = useCallback(() => {
    setTransitioning(true);
    setTimeout(() => {
      if (level >= maxLevel) {
        navigate('/?finished=true');
      } else {
        navigate(`/game/${level + 1}`);
      }
      setTransitioning(false);
    }, 350);
  }, [level, maxLevel, navigate]);

  if (!word || !aiConfig || !session) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-neutral-500 animate-pulse">載入中...</div>
      </div>
    );
  }

  const char = AI_CHARACTERS[aiCharacter];

  return (
    <motion.div
      className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col"
      animate={transitioning ? { y: -30, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
    >
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-neutral-800/50">
        <AIAvatar character={aiCharacter} isThinking={isThinking} isShaking={isShaking} />
        <div className="flex items-center gap-3">
          <ModelSelector
            currentConfig={aiConfig}
            onChange={(config) => setAiConfig(config)}
          />
          <ScoreHUD
            totalScore={totalScore}
            lastScoreGain={lastScoreGain}
            consecutivePerfects={consecutivePerfects}
          />
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 gap-8">
        <TargetWord
          word={word.word}
          level={level}
          totalLevels={maxLevel}
          difficulty={word.difficulty}
          forbiddenWords={word.forbidden}
          isRevealing={isRevealing}
        />

        <div className="w-full max-w-xl min-h-[80px]">
          <AnimatePresence mode="wait">
            {isThinking && (
              <motion.div
                key="thinking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 text-neutral-500"
              >
                <motion.span
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  style={{ color: char.colorHex }}
                >
                  {char.name} 思考中
                </motion.span>
                <span className="animate-pulse">...</span>
              </motion.div>
            )}

            {lastResponse && !isThinking && (
              <TypewriterReply
                key={`response-${attempts}`}
                guess={lastResponse.guess}
                reasoning={lastResponse.reasoning}
                isCorrect={lastResponse.isCorrect}
                typingSpeed={char.typingSpeed}
              />
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {errorMsg && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-red-400"
            >
              {errorMsg}
            </motion.p>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="px-6 py-6 border-t border-neutral-800/50">
        <div className="max-w-xl mx-auto space-y-4">
          {gameStatus === 'playing' && (
            <>
              <InputPanel
                onSubmit={handleSubmit}
                disabled={isThinking}
                placeholder={attempts === 0 ? '用你的方式描述這個詞...' : '試試換個角度描述...'}
              />
              <div className="flex justify-center">
                <AttemptDots current={attempts} max={MAX_ATTEMPTS} />
              </div>
            </>
          )}

          {gameStatus === 'correct' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <div>
                <p className="text-green-400 font-bold text-lg">
                  {attempts === 1 ? 'Perfect!' : '猜中了！'}
                </p>
                <p className="text-neutral-400 text-sm mt-1">
                  第 {attempts} 次描述命中 · 獲得{' '}
                  <span className="text-yellow-400 font-bold">{lastResponse?.score}</span> 分
                </p>
              </div>
              <button
                onClick={handleNextLevel}
                className="px-6 py-2.5 bg-white text-black font-medium rounded-lg
                           hover:bg-neutral-200 active:scale-95 transition-all duration-150"
              >
                {level >= maxLevel ? '查看結果' : '下一關 →'}
              </button>
            </motion.div>
          )}

          {gameStatus === 'failed' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-4"
            >
              <div>
                <p className="text-red-400 font-bold text-lg">本關失敗</p>
                <p className="text-neutral-400 text-sm mt-1">已用完 {MAX_ATTEMPTS} 次機會</p>
              </div>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    setAttempts(0);
                    setLastResponse(null);
                    setGameStatus('playing');
                    setErrorMsg(null);
                    setConsecutivePerfects(0);
                  }}
                  className="px-5 py-2 border border-neutral-600 text-neutral-300 rounded-lg
                             hover:bg-neutral-800 transition-colors duration-150"
                >
                  重試本關
                </button>
                <button
                  onClick={handleSkip}
                  className="px-5 py-2 bg-neutral-800 text-neutral-300 rounded-lg
                             hover:bg-neutral-700 transition-colors duration-150"
                >
                  跳過（不計分）→
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </footer>
    </motion.div>
  );
}
