import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  ClipboardList,
  Smile,
  BookOpen,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  KeyboardMode,
  NextCharSuggestion,
  PredictionCandidate,
  ThemeConfig,
} from '../types';
import { getPredictiveEmojis } from '../utils/emojiMatch';

interface PredictionBarProps {
  theme: ThemeConfig;
  mode: KeyboardMode;
  candidates: PredictionCandidate[];
  nextCharSuggestions: NextCharSuggestion[];
  activeBuffer: string;
  highlightedIndex?: number;
  clipboardCount: number;
  isVoiceListening: boolean;
  isVoiceProcessing: boolean;
  onSelectWord: (word: string) => void;
  onSelectChar: (char: string) => void;
  onInsertPunctuation: (char: string) => void;
  onToggleVoice: () => void;
  onOpenClipboard: () => void;
  onOpenEmoji: () => void;
  onOpenJuktoborno: () => void;
  onOpenDictionary: () => void;
}

export const PredictionBar: React.FC<PredictionBarProps> = ({
  theme,
  mode,
  candidates,
  nextCharSuggestions,
  activeBuffer,
  highlightedIndex = 0,
  clipboardCount,
  isVoiceListening,
  isVoiceProcessing,
  onSelectWord,
  onSelectChar,
  onInsertPunctuation,
  onToggleVoice,
  onOpenClipboard,
  onOpenEmoji,
  onOpenJuktoborno,
  onOpenDictionary,
}) => {
  const isGlass = theme.isGlass;
  const quickPunctuation = mode === 'phonetic' ? ['।', '?', '!', ',', '৳', '—'] : ['.', '?', '!', ',', ';', '-'];

  const predictiveEmojis = useMemo(
    () => (mode === 'phonetic' ? getPredictiveEmojis(activeBuffer, 3) : []),
    [activeBuffer, mode]
  );

  return (
    <div
      id="prediction-container"
      className="flex flex-col border-b select-none transition-colors duration-150"
      style={{
        backgroundColor: theme.suggestionBg,
        borderColor: theme.keyBorder,
        backdropFilter: theme.backdropBlur || 'none',
        WebkitBackdropFilter: theme.backdropBlur || 'none',
      }}
    >
      {/* 1. Primary Gboard Strip: Predictions + Thumb-Zone Utility Icons */}
      <div className="flex items-center justify-between px-2.5 sm:px-3 py-1.5 gap-2 min-h-[48px]">
        {/* Left & Center: Scrollable Word Candidates */}
        <div className="flex items-center gap-1 flex-1 overflow-x-auto no-scrollbar py-0.5">
          {mode === 'phonetic' && activeBuffer && (
            <button
              id="raw-english-candidate"
              type="button"
              onClick={() => onSelectWord(activeBuffer)}
              title={`ইংরেজি "${activeBuffer}" রাখুন`}
              className="flex items-center gap-1 px-2.5 h-9 rounded-xl text-xs font-mono transition-colors shrink-0 cursor-pointer opacity-80 hover:opacity-100"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.keyText,
                border: `1px dashed ${theme.keyBorder}`,
              }}
            >
              <span className="font-semibold" style={{ color: theme.accentColor }}>
                {activeBuffer}
              </span>
            </button>
          )}

          {predictiveEmojis.length > 0 && (
            <div className="flex items-center gap-1 shrink-0 pr-1.5 mr-1 border-r border-current/15">
              {predictiveEmojis.map(item => (
                <button
                  key={item.emoji}
                  type="button"
                  onClick={() => onSelectWord(item.emoji)}
                  title={`${item.bnName} (${item.name})`}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg hover:bg-white/10 transition-transform active:scale-90 cursor-pointer"
                >
                  <span>{item.emoji}</span>
                </button>
              ))}
            </div>
          )}

          {mode === 'phonetic' && candidates.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {candidates.map((cand, idx) => {
                const isSelected = idx === highlightedIndex;
                return (
                  <motion.button
                    layout
                    type="button"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.12 }}
                    key={`${cand.word}-${idx}`}
                    id={`predict-word-${idx}`}
                    onClick={() => onSelectWord(cand.word)}
                    title={`${cand.phoneticBreakdown || cand.meaningOrHint || 'শব্দ চয়ন করুন'} (শর্টকাট: ${idx + 1})`}
                    className={`flex items-center gap-1.5 px-3 h-9 rounded-xl text-sm sm:text-[15px] font-bangla transition-colors shrink-0 cursor-pointer ${
                      isSelected ? 'font-bold' : 'font-normal opacity-85 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: isSelected ? theme.suggestionActiveBg : 'transparent',
                      color: isSelected
                        ? isGlass
                          ? '#ffffff'
                          : theme.accentColor
                        : theme.keyText,
                      border: isSelected
                        ? `1px solid ${theme.accentColor}88`
                        : '1px solid transparent',
                    }}
                  >
                    {(activeBuffer || isSelected) && idx < 5 && (
                      <span
                        className="text-[10px] font-mono opacity-55 font-semibold"
                        style={{ color: isSelected ? theme.accentColor : theme.keySubText }}
                      >
                        {idx + 1}
                      </span>
                    )}
                    <span className="tracking-wide">{cand.word}</span>
                    {cand.source === 'custom' && (
                      <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </AnimatePresence>
          ) : (
            <div className="flex items-center gap-1">
              {quickPunctuation.map(punc => (
                <button
                  key={punc}
                  type="button"
                  onClick={() => onInsertPunctuation(punc)}
                  className="min-w-[36px] h-9 px-2.5 rounded-xl text-sm font-bangla transition-colors opacity-75 hover:opacity-100 cursor-pointer hover:bg-white/10"
                  style={{ color: theme.keyText }}
                >
                  {punc}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Gboard Signature Utility Icons (Thumb-Zone Ergonomics) */}
        <div
          className="flex items-center gap-1 shrink-0 pl-2 border-l"
          style={{ borderColor: theme.keyBorder }}
        >
          <button
            id="toolbar-emoji-btn"
            type="button"
            onClick={onOpenEmoji}
            title="ইমোজি প্যানেল"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer"
            style={{ color: theme.keySubText }}
          >
            <Smile className="w-[18px] h-[18px]" />
          </button>

          <button
            id="toolbar-clipboard-btn"
            type="button"
            onClick={onOpenClipboard}
            title="ক্লিপবোর্ড হিস্ট্রি"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer relative"
            style={{ color: theme.keySubText }}
          >
            <ClipboardList className="w-[18px] h-[18px]" />
            {clipboardCount > 0 && (
              <span
                className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full text-[9px] font-bold flex items-center justify-center"
                style={{
                  backgroundColor: theme.accentColor,
                  color: theme.accentText,
                }}
              >
                {clipboardCount > 9 ? '9+' : clipboardCount}
              </span>
            )}
          </button>

          <button
            id="toolbar-jukto-btn"
            type="button"
            onClick={onOpenJuktoborno}
            title="যুক্তবর্ণ সহকারী"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer"
            style={{ color: theme.keySubText }}
          >
            <Layers className="w-[18px] h-[18px]" />
          </button>

          <button
            id="toolbar-dict-btn"
            type="button"
            onClick={onOpenDictionary}
            title="ব্যক্তিগত অভিধান ও শর্টকাট"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer hidden min-[420px]:flex"
            style={{ color: theme.keySubText }}
          >
            <BookOpen className="w-[18px] h-[18px]" />
          </button>

          {/* Gboard Voice Dictation & Rumble Mic Trigger */}
          <button
            id="toolbar-voice-mic-btn"
            type="button"
            onClick={onToggleVoice}
            disabled={isVoiceProcessing}
            title="বাংলা ভয়েস টাইপিং (জি-বোর্ড রাম্বল সহ)"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-xs"
            style={{
              backgroundColor: isVoiceListening ? theme.accentColor : theme.cardBg,
              color: isVoiceListening ? theme.accentText : theme.accentColor,
              border: `1px solid ${isVoiceListening ? theme.accentColor : theme.keyBorder}`,
            }}
          >
            <Mic className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* 2. Contextual Character / Kar Assistant Strip (Phonetic Mode Only) */}
      {mode === 'phonetic' && (
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs border-t overflow-x-auto no-scrollbar"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          <span
            className="text-[11px] font-medium shrink-0 font-bangla opacity-70"
            style={{ color: theme.keySubText }}
          >
            কার ও যুক্তবর্ণ:
          </span>

          {nextCharSuggestions.length > 0 ? (
            nextCharSuggestions.slice(0, 9).map((sug, i) => (
              <button
                key={`${sug.label}-${i}`}
                type="button"
                id={`predict-char-${i}`}
                onClick={() => onSelectChar(sug.char)}
                title={sug.breakdown || sug.label}
                className="px-2.5 h-7 rounded-lg font-bangla text-xs transition-colors hover:brightness-110 shrink-0 flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: theme.cardBg,
                  color:
                    sug.type === 'juktoborno'
                      ? theme.accentColor
                      : theme.keyText,
                  border: `1px solid ${
                    sug.type === 'juktoborno'
                      ? `${theme.accentColor}66`
                      : theme.keyBorder
                  }`,
                }}
              >
                <span className="font-semibold">{sug.label}</span>
              </button>
            ))
          ) : (
            <span
              className="text-[11px] opacity-60 font-bangla truncate"
              style={{ color: theme.keySubText }}
            >
              স্পেসবারে স্লাইড করে কার্সর সরান • ব্যাকস্পেসে বামে স্লাইড করে শব্দ মুছুন
            </span>
          )}

          <div className="ml-auto flex items-center gap-1 shrink-0 pl-2">
            {quickPunctuation.map((p, idx) => (
              <button
                key={idx}
                type="button"
                id={`quick-punct-${idx}`}
                onClick={() => onInsertPunctuation(p)}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bangla transition-colors hover:bg-white/10 cursor-pointer"
                style={{
                  color: theme.keySubText,
                  border: `1px solid ${theme.keyBorder}`,
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
