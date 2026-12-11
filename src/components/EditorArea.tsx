import React, { useState, useRef, useEffect } from 'react';
import {
  Copy,
  Check,
  Trash2,
  ArrowLeftRight,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Undo2,
  Redo2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { AiPolishMode, ThemeConfig } from '../types';

interface EditorAreaProps {
  theme: ThemeConfig;
  text: string;
  onTextChange: (newText: string) => void;
  activeBuffer: string;
  composingBangla: string;
  bufferInsertIndex: number;
  onKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  editorRef: React.RefObject<HTMLTextAreaElement | null>;
  onCopyNotification?: (text: string) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onCursorChange?: (cursorPos: number) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
}

function toggleBanglaNumbers(str: string): string {
  const enToBn: Record<string, string> = {
    '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
    '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
  };
  const bnToEn: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  };

  return /[০-৯]/.test(str)
    ? str.replace(/[০-৯]/g, m => bnToEn[m] || m)
    : str.replace(/[0-9]/g, m => enToBn[m] || m);
}

const AI_MODES: { id: AiPolishMode; label: string; desc: string }[] = [
  { id: 'polish', label: 'বানান ও দাড়ি-কমা শুদ্ধ', desc: 'ভুল বানান ও বিরামচিহ্ন ঠিক করবে' },
  { id: 'formal', label: 'আনুষ্ঠানিক বাংলা (Formal)', desc: 'অফিস বা চিঠির জন্য মার্জিত ভাষা' },
  { id: 'casual', label: 'সাবলীল চলিত বাংলা', desc: 'প্রাকৃতিক ও সহজবোধ্য প্রকাশভঙ্গি' },
];

export const EditorArea: React.FC<EditorAreaProps> = ({
  theme,
  text,
  onTextChange,
  activeBuffer,
  composingBangla,
  bufferInsertIndex,
  onKeyDown,
  editorRef,
  onCopyNotification,
  isCollapsed = false,
  onToggleCollapse,
  onCursorChange,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
}) => {
  const [copied, setCopied] = useState(false);
  const [isAiPolishing, setIsAiPolishing] = useState(false);
  const [isAiMenuOpen, setIsAiMenuOpen] = useState(false);
  const [aiSuccess, setAiSuccess] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (aiMenuRef.current && !aiMenuRef.current.contains(e.target as Node)) {
        setIsAiMenuOpen(false);
      }
    };
    if (isAiMenuOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isAiMenuOpen]);

  // Caret-accurate splicing of active phonetic composition directly inside text
  const safeInsertIdx = Math.max(0, Math.min(text.length, bufferInsertIndex));
  const displayText = activeBuffer
    ? text.slice(0, safeInsertIdx) + composingBangla + text.slice(safeInsertIdx)
    : text;

  const charCount = displayText.length;
  const wordCount = displayText.trim() ? displayText.trim().split(/\s+/).length : 0;

  const handleAiPolish = async (polishMode: AiPolishMode = 'polish') => {
    if (!displayText.trim() || isAiPolishing) return;
    setIsAiMenuOpen(false);
    setIsAiPolishing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai-transliterate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: displayText, mode: polishMode }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        onTextChange(data.result);
        setAiSuccess(true);
        setTimeout(() => setAiSuccess(false), 2000);
      } else {
        setAiError(data.error || 'এআই শুদ্ধিকরণ ব্যর্থ হয়েছে।');
        setTimeout(() => setAiError(null), 3500);
      }
    } catch {
      setAiError('নেটওয়ার্ক সংযোগ বিঘ্নিত হয়েছে।');
      setTimeout(() => setAiError(null), 3500);
    } finally {
      setIsAiPolishing(false);
    }
  };

  const handleCopy = async () => {
    if (!displayText) return;
    try {
      await navigator.clipboard.writeText(displayText);
      setCopied(true);
      onCopyNotification?.(displayText);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopyNotification?.(displayText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleConvertNumbers = () => {
    if (!displayText) return;
    onTextChange(toggleBanglaNumbers(displayText));
  };

  if (isCollapsed) {
    return (
      <div
        id="editor-container-collapsed"
        className="px-3.5 py-2 border-b flex items-center justify-between gap-2 select-none"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.keyBorder,
        }}
      >
        <div className="flex-1 flex items-center gap-2 overflow-hidden">
          <button
            type="button"
            onClick={onToggleCollapse}
            title="এডিটর বড় করুন"
            className="w-8 h-8 rounded-lg flex items-center justify-center opacity-70 hover:opacity-100 hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            style={{ color: theme.keyText }}
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <div className="truncate font-bangla text-sm" style={{ color: theme.keyText }}>
            {displayText || <span className="opacity-40">এখানে লিখুন...</span>}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="px-3 h-8 rounded-xl text-xs font-medium font-bangla flex items-center gap-1.5 cursor-pointer shrink-0"
          style={{
            backgroundColor: theme.accentColor,
            color: theme.accentText,
          }}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'কপি হয়েছে' : 'কপি'}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      id="editor-container"
      className="flex flex-col flex-1 min-h-[165px] sm:min-h-[195px] max-h-[340px] border-b relative transition-colors duration-150"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.keyBorder,
      }}
    >
      {/* Writing Surface */}
      <div className="relative flex-1 px-4 py-3.5 sm:px-5 sm:py-4 overflow-hidden flex flex-col">
        {/* Floating Active IME Composing Indicator */}
        {activeBuffer && (
          <div
            className="absolute top-2.5 right-4 z-20 px-3 py-1 rounded-xl text-xs font-bangla flex items-center gap-2 shadow-lg border backdrop-blur-md"
            style={{
              backgroundColor: theme.windowBg,
              color: theme.keyText,
              borderColor: `${theme.accentColor}66`,
            }}
          >
            <span className="font-mono text-[11px] opacity-70">{activeBuffer}</span>
            <span className="opacity-40">➔</span>
            <span className="font-bold text-sm" style={{ color: theme.accentColor }}>
              {composingBangla}
            </span>
          </div>
        )}

        {/* AI Error Toast */}
        {aiError && (
          <div className="absolute top-2.5 left-4 z-20 px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 bg-rose-500/15 text-rose-300 border border-rose-500/30 shadow-md font-bangla">
            <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        <textarea
          ref={editorRef}
          id="bangla-editor-input"
          value={displayText}
          onChange={e => {
            if (!activeBuffer) {
              onTextChange(e.target.value);
            }
          }}
          onSelect={e => {
            if (!activeBuffer) {
              onCursorChange?.(e.currentTarget.selectionStart);
            }
          }}
          onClick={e => {
            if (!activeBuffer) {
              onCursorChange?.(e.currentTarget.selectionStart);
            }
          }}
          onKeyUp={e => {
            if (!activeBuffer) {
              onCursorChange?.(e.currentTarget.selectionStart);
            }
          }}
          onTouchEnd={e => {
            if (!activeBuffer) {
              onCursorChange?.(e.currentTarget.selectionStart);
            }
          }}
          onKeyDown={onKeyDown}
          placeholder="বাংলায় লিখতে শুরু করুন অথবা মাইক্রোফোনে কথা বলুন..."
          className="w-full flex-1 bg-transparent resize-none outline-none font-bangla text-base sm:text-[18px] leading-relaxed transition-colors selection:bg-sky-500/25 placeholder:opacity-40"
          style={{
            color: theme.keyText,
            fontFamily:
              theme.fontFamily === 'Noto Sans Bengali'
                ? "'Noto Sans Bengali', sans-serif"
                : "'Hind Siliguri', sans-serif",
          }}
          autoFocus
        />
      </div>

      {/* Focused Editor Bottom Utility Strip */}
      <div
        className="px-3 sm:px-4 py-1.5 flex items-center justify-between border-t text-xs select-none gap-2"
        style={{
          borderColor: theme.keyBorder,
          backgroundColor: theme.headerBg,
          color: theme.keySubText,
        }}
      >
        {/* Left: Collapse, Undo/Redo, Quiet Word Stats */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="এডিটর ছোট করুন"
              className="w-8 h-8 rounded-lg flex items-center justify-center opacity-65 hover:opacity-100 hover:bg-white/10 transition-colors cursor-pointer"
              style={{ color: theme.keyText }}
            >
              <ChevronUp className="w-4 h-4" />
            </button>
          )}

          {onUndo && (
            <button
              id="undo-btn"
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              title="পূর্বাবস্থায় ফেরান (Ctrl+Z)"
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ color: theme.keyText }}
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
          )}

          {onRedo && (
            <button
              id="redo-btn"
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              title="পুনরায় করুন (Ctrl+Y)"
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              style={{ color: theme.keyText }}
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="hidden min-[390px]:flex items-center gap-2 text-[11px] opacity-70 pl-1 font-bangla">
            <span>
              <strong style={{ color: theme.keyText }}>{wordCount}</strong> শব্দ
            </span>
            <span>·</span>
            <span>
              <strong style={{ color: theme.keyText }}>{charCount}</strong> অক্ষর
            </span>
          </div>
        </div>

        {/* Right: AI Polish Menu, Number Toggle, Copy, Clear */}
        <div className="flex items-center gap-1.5">
          {/* AI Polish Split Menu */}
          <div ref={aiMenuRef} className="relative flex items-center">
            <button
              id="ai-polish-btn"
              type="button"
              onClick={() => setIsAiMenuOpen(prev => !prev)}
              disabled={isAiPolishing || !displayText.trim()}
              title="এআই দিয়ে বানান, দাড়ি-কমা ও ভাষা শুদ্ধ করুন"
              className="h-8 px-2.5 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer font-bangla disabled:opacity-40 disabled:cursor-not-allowed border"
              style={{
                backgroundColor: aiSuccess ? '#10b981' : theme.cardBg,
                borderColor: aiSuccess ? '#10b981' : `${theme.accentColor}55`,
                color: aiSuccess ? '#ffffff' : theme.accentColor,
              }}
            >
              {isAiPolishing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span className="text-[11px] font-semibold">
                {isAiPolishing ? 'শুদ্ধ হচ্ছে...' : aiSuccess ? 'শুদ্ধ হয়েছে' : 'এআই পলিশ'}
              </span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {isAiMenuOpen && (
              <div
                className="absolute right-0 bottom-full mb-2 w-60 rounded-2xl border shadow-2xl p-1.5 z-50 backdrop-blur-xl"
                style={{
                  backgroundColor: theme.windowBg,
                  borderColor: theme.keyBorder,
                  color: theme.keyText,
                }}
              >
                {AI_MODES.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleAiPolish(m.id)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold font-bangla">{m.label}</div>
                    <div className="text-[10.5px] opacity-60 font-bangla">{m.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Numeral Toggle (১ ⇄ 1) */}
          <button
            id="toggle-numbers-btn"
            type="button"
            onClick={handleConvertNumbers}
            disabled={!displayText}
            title="সংখ্যা রূপান্তর (১ ⇄ 1)"
            className="h-8 px-2 rounded-xl flex items-center gap-1 transition-colors hover:bg-white/10 cursor-pointer border disabled:opacity-35"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.keyText,
              borderColor: theme.keyBorder,
            }}
          >
            <ArrowLeftRight className="w-3 h-3" />
            <span className="hidden sm:inline text-[11px] font-bangla">১⇄1</span>
          </button>

          {/* Primary Copy Action */}
          <button
            id="copy-text-btn"
            type="button"
            onClick={handleCopy}
            disabled={!displayText}
            title="ক্লিপবোর্ডে কপি করুন"
            className="h-8 px-3 rounded-xl flex items-center gap-1.5 font-medium font-bangla transition-transform active:scale-95 cursor-pointer disabled:opacity-40"
            style={{
              backgroundColor: theme.accentColor,
              color: theme.accentText,
            }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="text-[11px] font-semibold">{copied ? 'কপি হয়েছে' : 'কপি'}</span>
          </button>

          {/* Clear */}
          {displayText.length > 0 && (
            <button
              id="clear-text-btn"
              type="button"
              onClick={() => onTextChange('')}
              title="সব মুছে ফেলুন"
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              style={{ color: theme.keySubText }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
