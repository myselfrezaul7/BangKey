import React, { useState, useRef, useEffect } from 'react';
import {
  Copy,
  Check,
  Mic,
  Maximize2,
  Trash2,
  CornerDownLeft,
  Keyboard,
} from 'lucide-react';
import { KeyboardMode, PredictionCandidate, ThemeConfig } from '../types';

interface FloatingMiniBarProps {
  theme: ThemeConfig;
  mode: KeyboardMode;
  onModeToggle: () => void;
  text: string;
  onTextChange: (newText: string) => void;
  activeBuffer: string;
  composingBangla: string;
  bufferInsertIndex: number;
  candidates: PredictionCandidate[];
  highlightedIndex: number;
  onSelectWord: (word: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  onCursorChange: (pos: number) => void;
  onCopyNotification: (copied: string) => void;
  isVoiceListening: boolean;
  onToggleVoice: () => void;
  onCloseMiniBar: () => void;
  isPipWindow: boolean;
}

export const FloatingMiniBar: React.FC<FloatingMiniBarProps> = ({
  theme,
  mode,
  onModeToggle,
  text,
  onTextChange,
  activeBuffer,
  composingBangla,
  bufferInsertIndex,
  candidates,
  highlightedIndex,
  onSelectWord,
  onKeyDown,
  onCursorChange,
  onCopyNotification,
  isVoiceListening,
  onToggleVoice,
  onCloseMiniBar,
  isPipWindow,
}) => {
  const [autoCopyOnEnter, setAutoCopyOnEnter] = useState(true);
  const [copiedToast, setCopiedToast] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const safeInsertIdx = Math.max(0, Math.min(text.length, bufferInsertIndex));
  const displayText = activeBuffer
    ? text.slice(0, safeInsertIdx) + composingBangla + text.slice(safeInsertIdx)
    : text;

  const copyNow = async (overrideText?: string) => {
    const content = (overrideText ?? displayText).trim();
    if (!content) return;
    try {
      await navigator.clipboard.writeText(content);
    } catch {
      // Fallback copy via textarea selection inside PiP document
      if (inputRef.current) {
        inputRef.current.select();
        document.execCommand?.('copy');
      }
    }
    onCopyNotification(content);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 1800);
  };

  const handleMiniKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // F12 inside PiP window toggles Bangla/English instantaneously
    if (e.key === 'F12' && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      onModeToggle();
      return;
    }

    // Enter-to-Auto-Copy (when Shift is not held and no active phonetic buffer is mid-word)
    if (e.key === 'Enter' && !e.shiftKey && autoCopyOnEnter) {
      if (activeBuffer) {
        // First commit active buffer, then copy the resulting complete line
        e.preventDefault();
        const chosen =
          candidates[highlightedIndex]?.word || candidates[0]?.word || composingBangla;
        const committed = text.slice(0, safeInsertIdx) + chosen + text.slice(safeInsertIdx);
        onSelectWord(chosen);
        copyNow(committed);
        return;
      }
      if (displayText.trim()) {
        e.preventDefault();
        copyNow(displayText);
        return;
      }
    }

    // Ctrl+Enter always copies immediately
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      copyNow(displayText);
      return;
    }

    onKeyDown(e);
  };

  return (
    <div
      className={`flex flex-col select-none font-sans ${
        isPipWindow
          ? 'w-full h-screen'
          : 'fixed bottom-4 right-4 z-50 w-[min(94vw,460px)] rounded-2xl border shadow-2xl overflow-hidden'
      }`}
      style={{
        backgroundColor: theme.bgColor,
        color: theme.keyText,
        borderColor: theme.keyBorder,
        fontFamily: "'Plus Jakarta Sans', 'Hind Siliguri', sans-serif",
      }}
    >
      {/* Compact Header */}
      <div
        className="px-3 py-2 border-b flex items-center justify-between gap-2 shrink-0"
        style={{ backgroundColor: theme.headerBg, borderColor: theme.keyBorder }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
          >
            <Keyboard className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-bold tracking-tight truncate">BangKey Mini</span>

          {/* F12 Language Switch Pill */}
          <button
            type="button"
            onClick={onModeToggle}
            title="ভাষা পরিবর্তন (F12)"
            className="px-2 py-0.5 rounded-lg text-[11px] font-semibold font-bangla flex items-center gap-1 cursor-pointer border"
            style={{
              backgroundColor: mode === 'phonetic' ? `${theme.accentColor}22` : theme.cardBg,
              borderColor: mode === 'phonetic' ? `${theme.accentColor}66` : theme.keyBorder,
              color: mode === 'phonetic' ? theme.accentColor : theme.keySubText,
            }}
          >
            <span>{mode === 'phonetic' ? 'বাংলা' : 'EN'}</span>
            <span className="text-[9.5px] font-mono opacity-70">F12</span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setAutoCopyOnEnter(prev => !prev)}
            title="Enter চাপলেই অটো-কপি হবে"
            className="px-2 h-7 rounded-lg text-[10.5px] font-bangla flex items-center gap-1 cursor-pointer border transition-colors"
            style={{
              backgroundColor: autoCopyOnEnter ? `${theme.accentColor}20` : 'transparent',
              borderColor: autoCopyOnEnter ? `${theme.accentColor}55` : theme.keyBorder,
              color: autoCopyOnEnter ? theme.accentColor : theme.keySubText,
            }}
          >
            <CornerDownLeft className="w-3 h-3" />
            <span>অটো-কপি</span>
          </button>

          <button
            type="button"
            onClick={onToggleVoice}
            title="ভয়েস টাইপিং"
            className="w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
            style={{
              backgroundColor: isVoiceListening ? theme.accentColor : theme.cardBg,
              color: isVoiceListening ? theme.accentText : theme.accentColor,
            }}
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onCloseMiniBar}
            title="মূল BangKey উইন্ডোতে ফিরুন"
            className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: theme.keySubText }}
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Focused Input Surface */}
      <div className="relative flex-1 p-3 flex flex-col" style={{ backgroundColor: theme.cardBg }}>
        {copiedToast && (
          <div className="absolute top-2 right-3 z-20 px-2.5 py-1 rounded-lg bg-emerald-500 text-white text-[11px] font-bangla font-semibold shadow-md flex items-center gap-1">
            <Check className="w-3 h-3" />
            <span>কপি হয়েছে • Ctrl+V পেস্ট করুন</span>
          </div>
        )}

        <textarea
          ref={inputRef}
          value={displayText}
          onChange={e => {
            if (!activeBuffer) onTextChange(e.target.value);
          }}
          onSelect={e => {
            if (!activeBuffer) onCursorChange(e.currentTarget.selectionStart);
          }}
          onKeyDown={handleMiniKeyDown}
          rows={isPipWindow ? 3 : 2}
          placeholder={
            mode === 'phonetic'
              ? 'বাংলায় লিখুন → Enter চাপলেই কপি হবে...'
              : 'Type in English (press F12 for Bangla)...'
          }
          className="w-full flex-1 bg-transparent resize-none outline-none font-bangla text-base leading-relaxed placeholder:opacity-45"
          style={{ color: theme.keyText }}
        />
      </div>

      {/* Prediction & Quick Copy Footer */}
      <div
        className="px-2.5 py-1.5 border-t flex items-center justify-between gap-2 shrink-0"
        style={{ backgroundColor: theme.suggestionBg, borderColor: theme.keyBorder }}
      >
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar flex-1">
          {mode === 'phonetic' && candidates.length > 0 ? (
            candidates.slice(0, 5).map((cand, idx) => (
              <button
                key={`${cand.word}-${idx}`}
                type="button"
                onClick={() => onSelectWord(cand.word)}
                className="px-2 py-1 rounded-lg text-xs font-bangla shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    idx === highlightedIndex ? theme.suggestionActiveBg : 'transparent',
                  color: idx === highlightedIndex ? theme.accentColor : theme.keyText,
                  fontWeight: idx === highlightedIndex ? 700 : 400,
                }}
              >
                <span className="text-[9.5px] font-mono opacity-50 mr-1">{idx + 1}</span>
                {cand.word}
              </button>
            ))
          ) : (
            <span className="text-[11px] opacity-55 font-bangla truncate">
              {autoCopyOnEnter
                ? 'Enter: অটো-কপি • Shift+Enter: নতুন লাইন'
                : 'F12: বাংলা ⇄ English'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {displayText.length > 0 && (
            <button
              type="button"
              onClick={() => onTextChange('')}
              title="মুছে ফেলুন"
              className="w-7 h-7 rounded-lg flex items-center justify-center hover:text-rose-400 cursor-pointer"
              style={{ color: theme.keySubText }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => copyNow()}
            disabled={!displayText.trim()}
            className="h-7 px-2.5 rounded-lg text-[11px] font-semibold font-bangla flex items-center gap-1 cursor-pointer disabled:opacity-40"
            style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
          >
            {copiedToast ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            <span>{copiedToast ? 'কপি হয়েছে' : 'কপি'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
