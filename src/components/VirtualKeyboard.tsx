import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Delete, CornerDownLeft, ArrowUp, ArrowBigUpDash } from 'lucide-react';
import { KeyboardMode, KeyboardScale, KeyDefinition, ThemeConfig } from '../types';
import { PHONETIC_QWERTY_ROWS, PHONETIC_SYMBOLS_ROWS } from '../data/keyboardLayouts';
import { playTrackpadTick, warmAudioContext } from '../utils/audio';

const KEY_ALTERNATES: Record<string, string[]> = {
  KeyK: ['ক', 'খ', 'ক্ষ', 'ক্ক'],
  KeyG: ['গ', 'ঘ', 'জ্ঞ', 'গ্ন'],
  KeyT: ['ত', 'ট', 'ৎ', 'থ', 'ঠ'],
  KeyD: ['দ', 'ড', 'ধ', 'ঢ'],
  KeyN: ['ন', 'ণ', 'ং', 'ঁ'],
  KeyP: ['প', 'ফ', 'প্র', 'প্ত'],
  KeyB: ['ব', 'ভ', 'ব্র', 'ব্ব'],
  KeyM: ['ম', 'ম্ন', 'ম্ব', 'ম্ম'],
  KeyR: ['র', 'ড়', 'ঢ়', 'ৃ'],
  KeyS: ['স', 'শ', 'ষ', 'স্ত'],
  KeyA: ['া', 'আ', 'অ', '্যা'],
  KeyE: ['ে', 'এ', 'ঐ', 'ৈ'],
  KeyI: ['ি', 'ই', 'ঈ', 'ী'],
  KeyO: ['ো', 'ও', 'ঔ', 'ৌ'],
  KeyU: ['ু', 'উ', 'ঊ', 'ূ'],
  KeyJ: ['জ', 'ঝ', 'জ্ঞ'],
  KeyC: ['চ', 'ছ', 'চ্ছ'],
  KeyH: ['হ', 'ঃ', 'হ্ণ', 'হ্ম'],
  Digit1: ['১', '!'],
  Digit2: ['২', '@'],
  Digit3: ['৩', '#'],
  Digit4: ['৪', '৳', '$'],
  Digit5: ['৫', '%'],
  Digit6: ['৬', '^'],
  Digit7: ['৭', '&'],
  Digit8: ['৮', '*'],
  Digit9: ['৯', '('],
  Digit0: ['০', ')'],
};

const SHIFT_HINTS: Record<string, string> = {
  KeyT: 'ট',
  KeyD: 'ড',
  KeyR: 'ড়',
  KeyN: 'ণ',
  KeyS: 'ষ',
  KeyY: 'য',
  KeyH: 'ঃ',
  KeyJ: 'ঝ',
  KeyC: 'ছ',
  KeyK: 'খ',
  KeyG: 'ঘ',
  KeyP: 'ফ',
  KeyB: 'ভ',
  KeyZ: 'য',
};

interface VirtualKeyboardProps {
  theme: ThemeConfig;
  mode: KeyboardMode;
  onModeToggle: () => void;
  onKeyPress: (key: KeyDefinition) => void;
  onMoveCursor: (delta: number) => void;
  onDeleteWord: () => void;
  onOpenJuktoborno: () => void;
  onOpenSettings: () => void;
  onOpenEmoji?: () => void;
  showSubLabels: boolean;
  scale?: KeyboardScale;
}

interface KeyPreviewInfo {
  code: string;
  char: string;
  x: number;
  y: number;
  width: number;
}

interface LongPressPopoverInfo {
  code: string;
  x: number;
  y: number;
  alternates: string[];
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  theme,
  mode,
  onModeToggle,
  onKeyPress,
  onMoveCursor,
  onDeleteWord,
  onOpenJuktoborno,
  onOpenSettings,
  onOpenEmoji,
  showSubLabels,
  scale = 'standard',
}) => {
  const [shiftState, setShiftState] = useState<'off' | 'once' | 'locked'>('off');
  const [isSymbolsMode, setIsSymbolsMode] = useState(false);
  const [pressedKeyCode, setPressedKeyCode] = useState<string | null>(null);
  const lastShiftTapRef = useRef<number>(0);

  // Backspace Hold & Swipe-to-Delete States
  const [isHoldingDelete, setIsHoldingDelete] = useState(false);
  const [isSwipeDeleting, setIsSwipeDeleting] = useState(false);
  const [deleteCount, setDeleteCount] = useState(0);
  const backspaceHoldTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backspaceRepeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const backspacePointerStartXRef = useRef<number | null>(null);
  const backspaceLastStepXRef = useRef<number | null>(null);
  const backspaceConsumedGestureRef = useRef(false);

  // Spacebar Cursor Trackpad States
  const [isSpaceTracking, setIsSpaceTracking] = useState(false);
  const [spaceTrackDelta, setSpaceTrackDelta] = useState(0);
  const spacePointerStartXRef = useRef<number | null>(null);
  const spaceLastStepXRef = useRef<number | null>(null);
  const spaceConsumedSlideRef = useRef(false);

  // Long-Press Alternates & Elevated Key Preview
  const [popoverInfo, setPopoverInfo] = useState<LongPressPopoverInfo | null>(null);
  const longPressTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasLongPressRef = useRef(false);
  const [previewKey, setPreviewKey] = useState<KeyPreviewInfo | null>(null);
  const keyboardContainerRef = useRef<HTMLDivElement>(null);

  const isShiftActive = shiftState !== 'off';
  const rows = isSymbolsMode ? PHONETIC_SYMBOLS_ROWS : PHONETIC_QWERTY_ROWS;

  useEffect(() => {
    return () => {
      if (backspaceHoldTimeoutRef.current) clearTimeout(backspaceHoldTimeoutRef.current);
      if (backspaceRepeatIntervalRef.current) clearInterval(backspaceRepeatIntervalRef.current);
      if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current);
    };
  }, []);

  const triggerHaptic = useCallback((duration = 8) => {
    if (typeof window !== 'undefined' && 'navigator' in window && navigator.vibrate) {
      try {
        navigator.vibrate(duration);
      } catch {
        // Ignore browser vibration restrictions
      }
    }
  }, []);

  const stopBackspaceHold = useCallback(() => {
    if (backspaceHoldTimeoutRef.current) {
      clearTimeout(backspaceHoldTimeoutRef.current);
      backspaceHoldTimeoutRef.current = null;
    }
    if (backspaceRepeatIntervalRef.current) {
      clearInterval(backspaceRepeatIntervalRef.current);
      backspaceRepeatIntervalRef.current = null;
    }
    setIsHoldingDelete(false);
    setIsSwipeDeleting(false);
    setDeleteCount(0);
    backspacePointerStartXRef.current = null;
    backspaceLastStepXRef.current = null;
  }, []);

  const startBackspaceHold = useCallback(
    (key: KeyDefinition, clientX: number) => {
      stopBackspaceHold();
      backspaceConsumedGestureRef.current = false;
      backspacePointerStartXRef.current = clientX;
      backspaceLastStepXRef.current = clientX;

      let localCount = 0;

      // Delay before rapid char deletion so quick taps & left-swipe word delete feel crisp
      backspaceHoldTimeoutRef.current = setTimeout(() => {
        if (backspaceConsumedGestureRef.current) return;
        backspaceConsumedGestureRef.current = true;
        setIsHoldingDelete(true);

        const runFastDelete = () => {
          onKeyPress(key);
          localCount += 1;
          setDeleteCount(localCount);
          triggerHaptic(localCount % 3 === 0 ? 9 : 4);

          const nextInterval = localCount > 14 ? 28 : localCount > 6 ? 45 : 65;
          if (backspaceRepeatIntervalRef.current) {
            clearInterval(backspaceRepeatIntervalRef.current);
          }
          backspaceRepeatIntervalRef.current = setInterval(runFastDelete, nextInterval);
        };

        runFastDelete();
      }, 240);
    },
    [onKeyPress, stopBackspaceHold, triggerHaptic]
  );

  const handlePointerDown = (
    key: KeyDefinition,
    displayChar: string,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    warmAudioContext();
    setPressedKeyCode(key.code);
    wasLongPressRef.current = false;

    const isBackspace = key.type === 'backspace' || key.code === 'Backspace';
    const isSpace = key.type === 'space' || key.code === 'Space';
    const isLetter = key.code.startsWith('Key');

    if (isSpace) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      spacePointerStartXRef.current = e.clientX;
      spaceLastStepXRef.current = e.clientX;
      spaceConsumedSlideRef.current = false;
      setSpaceTrackDelta(0);
      return;
    }

    if (isBackspace) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      startBackspaceHold(key, e.clientX);
      return;
    }

    // Long-press alternates (only in Bangla phonetic mode or digits)
    const alts = KEY_ALTERNATES[key.code];
    if (alts && alts.length > 0 && (mode === 'phonetic' || key.code.startsWith('Digit'))) {
      if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current);
      const targetEl = e.currentTarget;
      longPressTimeoutRef.current = setTimeout(() => {
        wasLongPressRef.current = true;
        triggerHaptic(16);
        if (keyboardContainerRef.current) {
          const containerRect = keyboardContainerRef.current.getBoundingClientRect();
          const keyRect = targetEl.getBoundingClientRect();
          setPopoverInfo({
            code: key.code,
            x: keyRect.left - containerRect.left + keyRect.width / 2,
            y: keyRect.top - containerRect.top,
            alternates: alts,
          });
          setPreviewKey(null);
        }
      }, 340);
    }

    if (isLetter || key.type === 'char') {
      if (keyboardContainerRef.current) {
        const containerRect = keyboardContainerRef.current.getBoundingClientRect();
        const keyRect = e.currentTarget.getBoundingClientRect();
        setPreviewKey({
          code: key.code,
          char: displayChar,
          x: keyRect.left - containerRect.left,
          y: keyRect.top - containerRect.top,
          width: keyRect.width,
        });
      }
    }
  };

  const handlePointerMove = (key: KeyDefinition, e: React.PointerEvent<HTMLButtonElement>) => {
    const isSpace = key.type === 'space' || key.code === 'Space';
    const isBackspace = key.type === 'backspace' || key.code === 'Backspace';

    // 1. Gboard Spacebar Cursor Trackpad
    if (isSpace && spacePointerStartXRef.current !== null && spaceLastStepXRef.current !== null) {
      const totalDx = e.clientX - spacePointerStartXRef.current;
      if (!spaceConsumedSlideRef.current && Math.abs(totalDx) >= 14) {
        spaceConsumedSlideRef.current = true;
        setIsSpaceTracking(true);
        triggerHaptic(8);
      }

      if (spaceConsumedSlideRef.current) {
        const stepSize = 14;
        const stepDx = e.clientX - spaceLastStepXRef.current;
        if (Math.abs(stepDx) >= stepSize) {
          const steps = stepDx > 0 ? Math.floor(stepDx / stepSize) : Math.ceil(stepDx / stepSize);
          if (steps !== 0) {
            onMoveCursor(steps);
            setSpaceTrackDelta(prev => prev + steps);
            spaceLastStepXRef.current += steps * stepSize;
            playTrackpadTick();
            triggerHaptic(5);
          }
        }
      }
      return;
    }

    // 2. Gboard Backspace Swipe-Left to Delete Whole Words
    if (
      isBackspace &&
      backspacePointerStartXRef.current !== null &&
      backspaceLastStepXRef.current !== null
    ) {
      const totalDx = e.clientX - backspacePointerStartXRef.current;
      if (!isSwipeDeleting && totalDx <= -22) {
        // Cancel char repeat and switch to word-swipe mode
        if (backspaceHoldTimeoutRef.current) {
          clearTimeout(backspaceHoldTimeoutRef.current);
          backspaceHoldTimeoutRef.current = null;
        }
        if (backspaceRepeatIntervalRef.current) {
          clearInterval(backspaceRepeatIntervalRef.current);
          backspaceRepeatIntervalRef.current = null;
        }
        backspaceConsumedGestureRef.current = true;
        setIsHoldingDelete(false);
        setIsSwipeDeleting(true);
        backspaceLastStepXRef.current = e.clientX;
        onDeleteWord();
        setDeleteCount(1);
        triggerHaptic(14);
        return;
      }

      if (isSwipeDeleting) {
        const stepDx = e.clientX - backspaceLastStepXRef.current;
        if (stepDx <= -30) {
          onDeleteWord();
          setDeleteCount(prev => prev + 1);
          backspaceLastStepXRef.current = e.clientX;
          triggerHaptic(12);
        }
      }
    }
  };

  const handlePointerUpOrCancel = (
    key: KeyDefinition,
    e: React.PointerEvent<HTMLButtonElement>,
    isLeave = false
  ) => {
    setPressedKeyCode(null);

    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }

    const isSpace = key.type === 'space' || key.code === 'Space';
    const isBackspace = key.type === 'backspace' || key.code === 'Backspace';

    if (isSpace) {
      if (isLeave && spacePointerStartXRef.current !== null) return; // pointer captured
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      spacePointerStartXRef.current = null;
      spaceLastStepXRef.current = null;
      setIsSpaceTracking(false);
      setSpaceTrackDelta(0);
    }

    if (isBackspace) {
      if (isLeave && backspacePointerStartXRef.current !== null) return; // pointer captured
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
      stopBackspaceHold();
    }

    setPreviewKey(null);
  };

  const handleSelectAlternate = (altChar: string) => {
    triggerHaptic(10);
    onKeyPress({ primary: altChar, code: popoverInfo?.code || 'KeyAlternate', type: 'char' });
    setPopoverInfo(null);
    wasLongPressRef.current = true;
  };

  const handleKeyClick = (key: KeyDefinition) => {
    const isBackspace = key.type === 'backspace' || key.code === 'Backspace';
    const isSpace = key.type === 'space' || key.code === 'Space';

    if (wasLongPressRef.current) {
      wasLongPressRef.current = false;
      return;
    }

    if (isSpace && spaceConsumedSlideRef.current) {
      spaceConsumedSlideRef.current = false;
      return;
    }

    if (isBackspace) {
      if (backspaceConsumedGestureRef.current) {
        backspaceConsumedGestureRef.current = false;
        return;
      }
      triggerHaptic(10);
      onKeyPress(key);
      return;
    }

    if (key.code === 'ShiftLeft' || key.code === 'ShiftRight') {
      const now = Date.now();
      if (shiftState === 'once' && now - lastShiftTapRef.current < 360) {
        setShiftState('locked');
      } else if (shiftState === 'off') {
        setShiftState('once');
      } else {
        setShiftState('off');
      }
      lastShiftTapRef.current = now;
      triggerHaptic(8);
      return;
    }

    if (key.code === 'ToggleLang') {
      triggerHaptic(12);
      onModeToggle();
      return;
    }

    if (key.code === 'JuktoAssist') {
      onOpenJuktoborno();
      return;
    }

    if (key.code === 'Settings') {
      onOpenSettings();
      return;
    }

    if (key.code === 'EmojiPicker') {
      onOpenEmoji?.();
      return;
    }

    if (key.code === 'Symbols') {
      setIsSymbolsMode(true);
      return;
    }

    if (key.code === 'Letters') {
      setIsSymbolsMode(false);
      return;
    }

    if (key.type === 'action' || key.type === 'modifier') {
      return;
    }

    triggerHaptic(7);

    const isLetter = key.code.startsWith('Key');
    const effectivePrimary =
      key.code === 'Period' && mode === 'english' && !isSymbolsMode
        ? '.'
        : isLetter && isShiftActive
        ? key.primary.toUpperCase()
        : key.primary;

    onKeyPress({
      ...key,
      primary: effectivePrimary,
    });

    if (shiftState === 'once') {
      setShiftState('off');
    }
  };

  const isGlass = theme.isGlass;

  const keyHeightClass =
    scale === 'compact'
      ? 'h-11'
      : scale === 'spacious'
      ? 'h-13 sm:h-14'
      : 'h-11 sm:h-12';

  const rowGapClass = scale === 'compact' ? 'gap-1 sm:gap-1.5' : 'gap-1.5 sm:gap-2';
  const containerPaddingClass = scale === 'compact' ? 'p-2 sm:p-2.5' : 'p-2.5 sm:p-3.5';

  return (
    <div
      ref={keyboardContainerRef}
      id="virtual-keyboard"
      className={`w-full select-none flex flex-col relative transition-colors duration-150 ${containerPaddingClass} ${rowGapClass}`}
      style={{
        backgroundColor: theme.windowBg,
        backdropFilter: theme.backdropBlur || 'none',
        WebkitBackdropFilter: theme.backdropBlur || 'none',
      }}
    >
      {/* Floating Spacebar Trackpad HUD */}
      <AnimatePresence>
        {isSpaceTracking && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.94 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full text-xs font-bangla font-semibold shadow-xl border flex items-center gap-2"
            style={{
              backgroundColor: theme.accentColor,
              color: theme.accentText,
              borderColor: 'rgba(255,255,255,0.2)',
            }}
          >
            <span>⟵</span>
            <span>কার্সর ট্র্যাকপ্যাড ({spaceTrackDelta >= 0 ? `+${spaceTrackDelta}` : spaceTrackDelta})</span>
            <span>⟶</span>
          </motion.div>
        )}

        {/* Elevated Gboard Key Popup Preview */}
        {previewKey && !popoverInfo && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.85 }}
            animate={{ opacity: 1, y: -44, scale: 1.1 }}
            exit={{ opacity: 0, y: -8, scale: 0.85 }}
            transition={{ duration: 0.1 }}
            className="pointer-events-none absolute z-50 flex flex-col items-center justify-center rounded-xl font-bold shadow-2xl select-none"
            style={{
              left: previewKey.x + previewKey.width / 2 - 24,
              top: previewKey.y,
              width: 48,
              height: 50,
              backgroundColor: theme.accentColor,
              color: theme.accentText,
              boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            }}
          >
            <span className="text-xl leading-none font-sans font-semibold">{previewKey.char}</span>
            <div
              className="absolute -bottom-1 w-2.5 h-2.5 rotate-45"
              style={{ backgroundColor: theme.accentColor }}
            />
          </motion.div>
        )}

        {/* Long-Press Popover Alternates */}
        {popoverInfo && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.9 }}
            animate={{ opacity: 1, y: -52, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.9 }}
            transition={{ duration: 0.14 }}
            className="absolute z-50 flex items-center gap-1 p-1.5 rounded-2xl shadow-2xl select-none border backdrop-blur-md"
            style={{
              left: Math.max(8, popoverInfo.x - (popoverInfo.alternates.length * 42) / 2),
              top: popoverInfo.y,
              backgroundColor: theme.windowBg,
              borderColor: theme.accentColor,
              boxShadow: `0 12px 32px rgba(0,0,0,0.45), 0 0 0 1px ${theme.accentColor}44`,
            }}
          >
            {popoverInfo.alternates.map(alt => (
              <button
                key={alt}
                type="button"
                onClick={e => {
                  e.stopPropagation();
                  handleSelectAlternate(alt);
                }}
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bangla text-base font-bold transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                style={{
                  backgroundColor: theme.cardBg,
                  color: theme.keyText,
                  border: `1px solid ${theme.keyBorder}`,
                }}
              >
                {alt}
              </button>
            ))}
            <button
              type="button"
              onClick={e => {
                e.stopPropagation();
                setPopoverInfo(null);
              }}
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs opacity-60 hover:opacity-100 cursor-pointer ml-0.5"
              style={{ color: theme.keyText }}
              aria-label="বন্ধ করুন"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className={`flex items-center justify-center ${rowGapClass} w-full ${
            !isSymbolsMode && rowIndex === 2 ? 'px-2 sm:px-5' : ''
          }`}
        >
          {row.map((key, keyIndex) => {
            const isPressed = pressedKeyCode === key.code;
            const isSpace = key.type === 'space';
            const isEnter = key.type === 'enter';
            const isBackspace = key.type === 'backspace' || key.code === 'Backspace';
            const isShiftKey = key.code === 'ShiftLeft' || key.code === 'ShiftRight';
            const isLangKey = key.code === 'ToggleLang';
            const isShiftToggled = isShiftKey && isShiftActive;
            const isLetter = key.code.startsWith('Key');

            const widthClass = key.width ? key.width : 'flex-1 min-w-[28px] max-w-[60px]';

            const displayChar =
              key.code === 'Period' && mode === 'english' && !isSymbolsMode
                ? '.'
                : isLetter
                ? isShiftActive
                  ? key.primary.toUpperCase()
                  : key.primary.toLowerCase()
                : key.primary;

            // Gboard Material color surfaces
            let bgColor = theme.keyBg;
            let textColor = theme.keyText;

            if (isEnter) {
              bgColor = theme.accentColor;
              textColor = theme.accentText;
            } else if (key.type === 'action' || key.type === 'modifier' || isBackspace) {
              bgColor = theme.actionKeyBg;
              textColor = theme.actionKeyText;
            }

            if (isBackspace && (isHoldingDelete || isSwipeDeleting)) {
              bgColor = 'rgba(239, 68, 68, 0.22)';
              textColor = '#ef4444';
            } else if (isSpace && isSpaceTracking) {
              bgColor = `${theme.accentColor}28`;
              textColor = theme.accentColor;
            } else if (isShiftToggled) {
              bgColor = theme.accentColor;
              textColor = theme.accentText;
            } else if (isPressed) {
              bgColor = isEnter ? theme.accentColor : theme.keyActiveBg;
            }

            let keyBoxShadow = 'none';
            if (isGlass) {
              keyBoxShadow = isPressed
                ? `inset 0 1px 3px rgba(0, 0, 0, 0.35)`
                : 'inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 1px 2px rgba(0, 0, 0, 0.14)';
            } else if (theme.hasShadow) {
              keyBoxShadow = isPressed ? 'none' : '0 1px 1.5px rgba(0,0,0,0.08)';
            }

            const subLabelText =
              mode === 'phonetic' && showSubLabels
                ? isShiftActive && SHIFT_HINTS[key.code]
                  ? SHIFT_HINTS[key.code]
                  : key.secondary
                : undefined;

            return (
              <button
                key={`${key.code}-${keyIndex}`}
                type="button"
                id={`key-${key.code}-${keyIndex}`}
                onPointerDown={e => handlePointerDown(key, displayChar, e)}
                onPointerMove={e => handlePointerMove(key, e)}
                onPointerUp={e => handlePointerUpOrCancel(key, e, false)}
                onPointerLeave={e => handlePointerUpOrCancel(key, e, true)}
                onPointerCancel={e => handlePointerUpOrCancel(key, e, false)}
                onClick={() => handleKeyClick(key)}
                title={
                  isSpace
                    ? 'স্পেস দিন বা আঙুল/মাউস স্লাইড করে কার্সর সরান'
                    : isBackspace
                    ? 'মুছুন (বামে স্লাইড করলে পুরো শব্দ মুছবে)'
                    : isLangKey
                    ? 'ভাষা পরিবর্তন করুন (বাংলা ⇄ English)'
                    : isShiftKey
                    ? 'Shift (ডাবল ট্যাপ করলে Caps Lock)'
                    : undefined
                }
                className={`${keyHeightClass} relative flex items-center justify-center transition-transform duration-75 cursor-pointer overflow-visible touch-none ${widthClass} active:scale-[0.95]`}
                style={{
                  backgroundColor: bgColor,
                  color: textColor,
                  borderRadius: `${theme.borderRadius || 10}px`,
                  border:
                    isBackspace && (isHoldingDelete || isSwipeDeleting)
                      ? '1.5px solid #ef4444'
                      : isSpace && isSpaceTracking
                      ? `1.5px solid ${theme.accentColor}`
                      : theme.hasBorders
                      ? `1px solid ${theme.keyBorder}`
                      : 'none',
                  boxShadow: keyBoxShadow,
                  backdropFilter: isGlass ? 'blur(14px)' : 'none',
                  WebkitBackdropFilter: isGlass ? 'blur(14px)' : 'none',
                }}
              >
                {/* Backspace Hold / Swipe-Word Delete Indicator */}
                {isBackspace && (isHoldingDelete || isSwipeDeleting) && deleteCount > 0 && (
                  <div
                    className="absolute -top-9 right-0 z-50 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-600 text-white shadow-lg flex items-center gap-1.5 font-bangla whitespace-nowrap pointer-events-none"
                  >
                    <span>{isSwipeDeleting ? 'শব্দ মুছছে' : 'মুছছে'}</span>
                    <span className="bg-black/30 px-1.5 rounded font-mono text-[10px]">
                      ×{deleteCount}
                    </span>
                  </div>
                )}

                {/* Secondary phonetic hint in top-right corner */}
                {subLabelText && (
                  <span
                    className={`absolute top-1 right-1.5 text-[9.5px] font-bangla select-none leading-none pointer-events-none ${
                      isShiftActive && SHIFT_HINTS[key.code]
                        ? 'font-bold opacity-95'
                        : 'opacity-45'
                    }`}
                    style={{
                      color:
                        isShiftActive && SHIFT_HINTS[key.code]
                          ? theme.accentColor
                          : theme.keySubText,
                    }}
                  >
                    {subLabelText}
                  </span>
                )}

                {/* Primary Keycap Label */}
                <span
                  className={`leading-none select-none z-10 flex items-center justify-center pointer-events-none ${
                    isSpace
                      ? 'font-bangla text-xs font-medium tracking-wide opacity-80'
                      : isLetter
                      ? 'text-[17px] sm:text-lg font-medium font-sans'
                      : 'font-bangla text-sm sm:text-base font-medium'
                  }`}
                >
                  {isSpace ? (
                    <span className="flex items-center gap-1.5">
                      <span className="opacity-40 text-[10px]">◂</span>
                      <span>{mode === 'phonetic' ? 'বাংলা ফনেটিক' : 'English (ABC)'}</span>
                      <span className="opacity-40 text-[10px]">▸</span>
                    </span>
                  ) : isBackspace ? (
                    <Delete className="w-[18px] h-[18px]" />
                  ) : isEnter ? (
                    <CornerDownLeft className="w-[18px] h-[18px]" />
                  ) : isShiftKey ? (
                    shiftState === 'locked' ? (
                      <ArrowBigUpDash className="w-[19px] h-[19px] fill-current" />
                    ) : (
                      <ArrowUp
                        className={`w-[18px] h-[18px] ${
                          shiftState === 'once' ? 'stroke-[2.5]' : ''
                        }`}
                      />
                    )
                  ) : isLangKey ? (
                    <Globe className="w-[17px] h-[17px]" />
                  ) : (
                    displayChar
                  )}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
