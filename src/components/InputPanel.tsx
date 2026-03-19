import { useState, useRef, useEffect } from 'react';

interface InputPanelProps {
  onSubmit: (description: string) => void;
  disabled: boolean;
  placeholder?: string;
}

export default function InputPanel({
  onSubmit,
  disabled,
  placeholder = '用你的方式描述這個詞...',
}: InputPanelProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!disabled && inputRef.current) inputRef.current.focus();
  }, [disabled]);

  function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setText('');
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="relative">
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={2}
          className="w-full px-4 py-3 pr-20 bg-neutral-900 border border-neutral-700 rounded-xl
                     text-neutral-100 placeholder-neutral-500 resize-none
                     focus:outline-none focus:border-neutral-500 focus:ring-1 focus:ring-neutral-500
                     disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-200"
        />
        <button
          onClick={handleSubmit}
          disabled={disabled || !text.trim()}
          className="absolute right-3 bottom-3 px-4 py-1.5 bg-white text-black text-sm font-medium
                     rounded-lg hover:bg-neutral-200 active:scale-95
                     disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
        >
          送出
        </button>
      </div>
      <p className="text-xs text-neutral-600 mt-2 text-center">
        按 Enter 送出，Shift+Enter 換行
      </p>
    </div>
  );
}
