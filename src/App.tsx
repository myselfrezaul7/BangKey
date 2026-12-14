import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { TitleBar } from './components/TitleBar';
import { PredictionBar } from './components/PredictionBar';
import { VoiceDictationOverlay } from './components/VoiceDictationOverlay';
import { VirtualKeyboard } from './components/VirtualKeyboard';
import { EditorArea } from './components/EditorArea';
import { JuktobornoDrawer } from './components/JuktobornoDrawer';
import { ThemeCustomizerModal } from './components/ThemeCustomizerModal';
import { EmojiPickerDrawer } from './components/EmojiPickerDrawer';
import { DictionaryModal } from './components/DictionaryModal';
import { ClipboardDrawer } from './components/ClipboardDrawer';
import { CardExportModal } from './components/CardExportModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ChitiLikhunModal } from './components/ChitiLikhunModal';
import { FloatingMiniBar } from './components/FloatingMiniBar';
import { DesktopAnywhereModal } from './components/DesktopAnywhereModal';
import {
  ClipboardHistoryItem,
  CustomDictionaryEntry,
  KeyboardMode,
  KeyboardScale,
  KeyDefinition,
  ThemeConfig,
  VoiceRumbleSettings,
  WindowWidth,
} from './types';
import { THEME_PRESETS } from './data/themes';
import { getContextualSuggestions, recordUserWordTransition } from './utils/predictionEngine';
import { transliteratePhonetic } from './data/banglaPhonetic';
import { playKeyClick } from './utils/audio';
import { useVoiceDictation } from './hooks/useVoiceDictation';

const DEFAULT_CUSTOM_DICTIONARY: CustomDictionaryEntry[] = [
  { id: '1', shortcut: 'asl', expansion: 'আসসালামু আলাইকুম', createdAt: Date.now() },
  { id: '2', shortcut: 'ty', expansion: 'অনেক অনেক ধন্যবাদ', createdAt: Date.now() },
  { id: '3', shortcut: 'shuvo', expansion: 'শুভ সকাল', createdAt: Date.now() },
  { id: '4', shortcut: 'bhalo', expansion: 'ভালো আছি', createdAt: Date.now() },
];

const DEFAULT_VOICE_RUMBLE: VoiceRumbleSettings = {
  hapticRumble: true,
  visualRumble: true,
  bassCue: true,
  intensity: 'medium',
};

export default function App() {
  const [isGlobalVoiceLaunch] = useState(
    () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('bangkeyGlobalVoice') === '1'
  );
  // Theme state
  const [activeTheme, setActiveTheme] = useState<ThemeConfig>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_kb_theme_v2');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return THEME_PRESETS[0];
  });

  // Layout & Keyboard Preferences
  const [keyboardScale, setKeyboardScale] = useState<KeyboardScale>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_kb_scale');
      if (saved === 'compact' || saved === 'standard' || saved === 'spacious') {
        return saved;
      }
    }
    return 'standard';
  });

  const [windowWidth, setWindowWidth] = useState<WindowWidth>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_kb_width');
      if (saved === 'compact' || saved === 'standard' || saved === 'wide' || saved === 'full') {
        return saved;
      }
    }
    return 'standard';
  });

  const [voiceRumbleSettings, setVoiceRumbleSettings] = useState<VoiceRumbleSettings>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_voice_rumble');
      if (saved) {
        try {
          return { ...DEFAULT_VOICE_RUMBLE, ...JSON.parse(saved) };
        } catch {
          // fallback
        }
      }
    }
    return DEFAULT_VOICE_RUMBLE;
  });

  const [isEditorCollapsed, setIsEditorCollapsed] = useState<boolean>(false);
  const [mode, setMode] = useState<KeyboardMode>('phonetic');
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(true);
  const [soundStyle, setSoundStyle] = useState<'mechanical' | 'soft' | 'bubble'>('soft');
  const [showSubLabels, setShowSubLabels] = useState<boolean>(true);

  // Modals & Drawers
  const [isJuktobornoOpen, setIsJuktobornoOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState<boolean>(false);
  const [isDictionaryOpen, setIsDictionaryOpen] = useState<boolean>(false);
  const [isClipboardOpen, setIsClipboardOpen] = useState<boolean>(false);
  const [isCardExportOpen, setIsCardExportOpen] = useState<boolean>(false);
  const [isChitiLikhunOpen, setIsChitiLikhunOpen] = useState<boolean>(false);
  const [isChitiFromCard, setIsChitiFromCard] = useState<boolean>(false);
  const [isDesktopAnywhereOpen, setIsDesktopAnywhereOpen] = useState<boolean>(false);

  // Always-On-Top Floating Mini-Bar (Document Picture-in-Picture + fallback)
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [isInlineMiniBarOpen, setIsInlineMiniBarOpen] = useState<boolean>(false);
  const [modeToast, setModeToast] = useState<string | null>(null);
  const modeToastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isPipSupported =
    typeof window !== 'undefined' &&
    'documentPictureInPicture' in window;

  const [autoSpacePunctuation] = useState<boolean>(true);

  // Custom Personal Dictionary
  const [customDictionary, setCustomDictionary] = useState<CustomDictionaryEntry[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_keyboard_dictionary');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return DEFAULT_CUSTOM_DICTIONARY;
  });

  // Multi-Item Clipboard History
  const [clipboardHistory, setClipboardHistory] = useState<ClipboardHistoryItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bangla_clipboard_history');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return [];
  });

  // Editor & Caret State
  const [text, setText] = useState<string>('আমার সোনার বাংলা, আমি তোমায় ভালোবাসি। ');
  const [cursorPos, setCursorPos] = useState<number>(39);
  const [undoStack, setUndoStack] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const bufferInsertIndexRef = useRef<number>(39);

  const [activeBuffer, setActiveBuffer] = useState<string>('');
  const [highlightedCandidateIndex, setHighlightedCandidateIndex] = useState<number>(0);
  const [isNavigatingSuggestions, setIsNavigatingSuggestions] = useState<boolean>(false);
  const editorRef = useRef<HTMLTextAreaElement | null>(null);

  // Persist user preferences
  useEffect(() => {
    localStorage.setItem('bangla_kb_theme_v2', JSON.stringify(activeTheme));
  }, [activeTheme]);

  useEffect(() => {
    localStorage.setItem('bangla_kb_scale', keyboardScale);
  }, [keyboardScale]);

  useEffect(() => {
    localStorage.setItem('bangla_kb_width', windowWidth);
  }, [windowWidth]);

  useEffect(() => {
    localStorage.setItem('bangla_voice_rumble', JSON.stringify(voiceRumbleSettings));
  }, [voiceRumbleSettings]);

  useEffect(() => {
    localStorage.setItem('bangla_keyboard_dictionary', JSON.stringify(customDictionary));
  }, [customDictionary]);

  useEffect(() => {
    localStorage.setItem('bangla_clipboard_history', JSON.stringify(clipboardHistory));
  }, [clipboardHistory]);

  const triggerAudio = useCallback(
    (isSpecial = false) => {
      if (isSoundEnabled) {
        playKeyClick(isSpecial, soundStyle);
      }
    },
    [isSoundEnabled, soundStyle]
  );

  // Central caret-aware text mutation pipeline with Undo/Redo
  const updateTextWithHistory = useCallback((nextText: string, newCursor?: number) => {
    setText(prev => {
      if (prev !== nextText) {
        setUndoStack(u => [...u.slice(-40), prev]);
        setRedoStack([]);
      }
      return nextText;
    });
    if (typeof newCursor === 'number') {
      const clamped = Math.max(0, Math.min(nextText.length, newCursor));
      setCursorPos(clamped);
      requestAnimationFrame(() => {
        if (editorRef.current) {
          try {
            editorRef.current.selectionStart = clamped;
            editorRef.current.selectionEnd = clamped;
          } catch {
            // Ignore selection errors
          }
        }
      });
    }
  }, []);

  // Insert arbitrary text cleanly at the current caret (used by Voice, Clipboard, Emoji, Juktoborno)
  const insertTextAtCaret = useCallback(
    (chunk: string, addSmartSpaces = false) => {
      if (!chunk) return;
      const pos = editorRef.current?.selectionStart ?? cursorPos;
      const safePos = Math.max(0, Math.min(text.length, pos));
      const before = text.slice(0, safePos);
      const after = text.slice(safePos);

      const leadSpace =
        addSmartSpaces && before.length > 0 && !/\s$/.test(before) ? ' ' : '';
      const trailSpace =
        addSmartSpaces && after.length > 0 && !/^\s/.test(after) ? ' ' : '';

      const inserted = `${leadSpace}${chunk}${trailSpace}`;
      const nextText = before + inserted + after;
      updateTextWithHistory(nextText, before.length + inserted.length);

      if (editorRef.current) {
        editorRef.current.focus();
      }
    },
    [cursorPos, text, updateTextWithHistory]
  );

  // Real-time Bangla transliteration & contextual predictions
  const rawTransliteration =
    mode === 'phonetic' && activeBuffer ? transliteratePhonetic(activeBuffer).primary : '';

  const { wordCandidates, nextCharSuggestions } = useMemo(
    () =>
      mode === 'phonetic'
        ? getContextualSuggestions(text, activeBuffer, customDictionary, rawTransliteration, cursorPos)
        : { wordCandidates: [], nextCharSuggestions: [] },
    [mode, text, activeBuffer, customDictionary, rawTransliteration, cursorPos]
  );

  const composingBangla =
    mode === 'phonetic' && activeBuffer
      ? wordCandidates[highlightedCandidateIndex]?.word ||
        wordCandidates[0]?.word ||
        rawTransliteration
      : '';

  // Gboard Voice Dictation + Rumble Hook
  const voiceDictation = useVoiceDictation({
    rumbleSettings: voiceRumbleSettings,
    relayToDesktop: isGlobalVoiceLaunch,
    onTranscriptReady: useCallback(
      (transcript: string) => {
        setActiveBuffer('');
        insertTextAtCaret(transcript, true);
      },
      [insertTextAtCaret]
    ),
  });

  useEffect(() => {
    if (!isGlobalVoiceLaunch) return;
    let stopped = false;
    let stopRequested = false;
    void fetch('/api/desktop-voice/start', { method: 'POST' })
      .then(() => voiceDictation.startListening())
      .catch(() => {
        stopRequested = true;
      });

    const timer = window.setInterval(() => {
      if (stopped || stopRequested) return;
      void fetch('/api/desktop-voice/status')
        .then(response => response.json() as Promise<{ active: boolean }>)
        .then(status => {
          if (!status.active && !stopRequested) {
            stopRequested = true;
            voiceDictation.stopListening();
          }
        })
        .catch(() => {});
    }, 350);

    return () => {
      stopped = true;
      window.clearInterval(timer);
    };
  }, [isGlobalVoiceLaunch]);

  const handleToggleVoice = useCallback(() => {
    if (voiceDictation.isListening) {
      voiceDictation.stopListening();
    } else {
      // Flush active phonetic buffer cleanly before dictating
      if (activeBuffer && composingBangla) {
        const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
        const nextText =
          text.slice(0, insertIdx) + composingBangla + ' ' + text.slice(insertIdx);
        updateTextWithHistory(nextText, insertIdx + composingBangla.length + 1);
        setActiveBuffer('');
      }
      voiceDictation.startListening();
    }
  }, [voiceDictation, activeBuffer, composingBangla, text, updateTextWithHistory]);

  // Mode switching (commits any active phonetic buffer first + crisp HUD toast)
  const handleModeChange = useCallback(
    (nextMode: KeyboardMode) => {
      if (nextMode === mode) return;
      triggerAudio(true);
      if (activeBuffer && composingBangla) {
        const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
        const nextText = text.slice(0, insertIdx) + composingBangla + text.slice(insertIdx);
        updateTextWithHistory(nextText, insertIdx + composingBangla.length);
        setActiveBuffer('');
      }
      setMode(nextMode);
      setModeToast(nextMode === 'phonetic' ? 'F12 • বাংলা ফনেটিক চালু' : 'F12 • English (ABC)');
      if (modeToastTimerRef.current) clearTimeout(modeToastTimerRef.current);
      modeToastTimerRef.current = setTimeout(() => setModeToast(null), 1600);
    },
    [mode, activeBuffer, composingBangla, text, updateTextWithHistory, triggerAudio]
  );

  // Global F12 Avro-style language toggle anywhere inside BangKey
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F12' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        handleModeChange(mode === 'phonetic' ? 'english' : 'phonetic');
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [handleModeChange, mode]);

  // Launch or toggle Always-On-Top Floating Mini-Bar via Document Picture-in-Picture
  const handleLaunchMiniBar = useCallback(async () => {
    // If already open, close it
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
      setPipWindow(null);
      return;
    }
    if (isInlineMiniBarOpen) {
      setIsInlineMiniBarOpen(false);
      return;
    }

    const docPip = (
      window as unknown as {
        documentPictureInPicture?: {
          requestWindow: (opts: { width: number; height: number }) => Promise<Window>;
        };
      }
    ).documentPictureInPicture;

    if (docPip) {
      try {
        const win = await docPip.requestWindow({ width: 470, height: 220 });
        // Clone stylesheets & fonts so PiP window matches BangKey theme identically
        Array.from(document.styleSheets).forEach(sheet => {
          try {
            if (sheet.href) {
              const link = win.document.createElement('link');
              link.rel = 'stylesheet';
              link.href = sheet.href;
              win.document.head.appendChild(link);
            } else if (sheet.cssRules) {
              const style = win.document.createElement('style');
              style.textContent = Array.from(sheet.cssRules)
                .map(r => r.cssText)
                .join('\n');
              win.document.head.appendChild(style);
            }
          } catch {
            // Ignore cross-origin stylesheet inspection restrictions
          }
        });
        win.document.title = 'BangKey Mini (F12)';
        win.document.body.style.margin = '0';
        win.document.body.style.overflow = 'hidden';

        win.addEventListener('pagehide', () => {
          setPipWindow(null);
        });
        setPipWindow(win);
        return;
      } catch {
        // Fall through to compact inline mini-bar if PiP blocked in iframe
      }
    }

    setIsInlineMiniBarOpen(true);
  }, [pipWindow, isInlineMiniBarOpen]);

  const handleCloseMiniBar = useCallback(() => {
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
    }
    setPipWindow(null);
    setIsInlineMiniBarOpen(false);
    window.focus();
  }, [pipWindow]);

  useEffect(() => {
    return () => {
      if (modeToastTimerRef.current) clearTimeout(modeToastTimerRef.current);
    };
  }, []);

  // Undo & Redo
  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    triggerAudio(true);
    const prev = undoStack[undoStack.length - 1];
    setRedoStack(r => [...r, text]);
    setUndoStack(u => u.slice(0, -1));
    setText(prev);
    setCursorPos(prev.length);
    setActiveBuffer('');
  }, [undoStack, text, triggerAudio]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    triggerAudio(true);
    const next = redoStack[redoStack.length - 1];
    setUndoStack(u => [...u, text]);
    setRedoStack(r => r.slice(0, -1));
    setText(next);
    setCursorPos(next.length);
    setActiveBuffer('');
  }, [redoStack, text, triggerAudio]);

  // Spacebar Trackpad Cursor Movement
  const handleMoveCursor = useCallback(
    (delta: number) => {
      if (activeBuffer) {
        const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
        const nextText = text.slice(0, insertIdx) + composingBangla + text.slice(insertIdx);
        const committedPos = insertIdx + composingBangla.length;
        setActiveBuffer('');
        updateTextWithHistory(nextText, committedPos + delta);
        return;
      }

      const current = editorRef.current?.selectionStart ?? cursorPos;
      const nextPos = Math.max(0, Math.min(text.length, current + delta));
      setCursorPos(nextPos);
      if (editorRef.current) {
        editorRef.current.focus();
        try {
          editorRef.current.selectionStart = nextPos;
          editorRef.current.selectionEnd = nextPos;
        } catch {
          // Ignore
        }
      }
    },
    [activeBuffer, composingBangla, cursorPos, text, updateTextWithHistory]
  );

  // Backspace Swipe-Left Whole Word Delete
  const handleDeleteWord = useCallback(() => {
    if (activeBuffer.length > 0) {
      setActiveBuffer('');
      setHighlightedCandidateIndex(0);
      return;
    }

    const pos = editorRef.current?.selectionStart ?? cursorPos;
    const safePos = Math.max(0, Math.min(text.length, pos));
    if (safePos === 0) return;

    const before = text.slice(0, safePos);
    const after = text.slice(safePos);

    // Strip trailing whitespace then the last word token
    const trimmed = before.replace(/[ \t]+$/, '');
    const cutIdx = trimmed.search(/[^\s]+$/);
    const nextBefore = cutIdx >= 0 ? trimmed.slice(0, cutIdx) : trimmed.slice(0, Math.max(0, trimmed.length - 1));

    const nextText = nextBefore + after;
    updateTextWithHistory(nextText, nextBefore.length);
  }, [activeBuffer, cursorPos, text, updateTextWithHistory]);

  // Clipboard History Management
  const handleAddClipboardItem = useCallback((clipText: string) => {
    const clean = clipText.trim();
    if (!clean) return;
    setClipboardHistory(prev => {
      const existing = prev.find(i => i.text === clean);
      if (existing) {
        return [
          { ...existing, timestamp: Date.now() },
          ...prev.filter(i => i.id !== existing.id),
        ];
      }
      const next: ClipboardHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text: clean,
        timestamp: Date.now(),
        pinned: false,
      };
      return [next, ...prev].slice(0, 25);
    });
  }, []);

  const handleTogglePinClip = useCallback((id: string) => {
    setClipboardHistory(prev =>
      prev.map(item => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  }, []);

  const handleDeleteClip = useCallback((id: string) => {
    setClipboardHistory(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleClearUnpinnedClips = useCallback(() => {
    setClipboardHistory(prev => prev.filter(item => item.pinned));
  }, []);

  // Commit chosen word to editor text with caret-awareness
  const handleSelectWord = useCallback(
    (chosenWord: string) => {
      triggerAudio(true);
      const isComposing = activeBuffer.length > 0;
      const insertPos = isComposing
        ? Math.max(0, Math.min(text.length, bufferInsertIndexRef.current))
        : Math.max(0, Math.min(text.length, editorRef.current?.selectionStart ?? cursorPos));

      const before = text.slice(0, insertPos);
      const after = text.slice(insertPos);

      const cleanTokens = before
        .trim()
        .split(/\s+/)
        .map(w => w.replace(/[।,\.?!:;"'“”‘’()\[\]{}\-—]/g, '').trim())
        .filter(Boolean);
      const lastPrevWord = cleanTokens.length > 0 ? cleanTokens[cleanTokens.length - 1] : '';

      let nextText = '';
      let nextCursor = 0;

      if (!isComposing && before.length > 0 && !/\s$/.test(before)) {
        const lastSpaceIdx = Math.max(before.lastIndexOf(' '), before.lastIndexOf('\n'));
        const prefix = lastSpaceIdx >= 0 ? before.slice(0, lastSpaceIdx + 1) : '';
        const needsTrailingSpace = !after.startsWith(' ');
        nextText = prefix + chosenWord + (needsTrailingSpace ? ' ' : '') + after;
        nextCursor = prefix.length + chosenWord.length + (needsTrailingSpace ? 1 : 0);
      } else {
        const needsPrecedingSpace =
          before.length > 0 && !before.endsWith(' ') && !before.endsWith('\n');
        const needsTrailingSpace = !after.startsWith(' ');
        const insertChunk =
          (needsPrecedingSpace ? ' ' : '') + chosenWord + (needsTrailingSpace ? ' ' : '');
        nextText = before + insertChunk + after;
        nextCursor = before.length + insertChunk.length;
      }

      if (lastPrevWord) {
        recordUserWordTransition(lastPrevWord, chosenWord);
      }

      updateTextWithHistory(nextText, nextCursor);
      setActiveBuffer('');
      setHighlightedCandidateIndex(0);
      setIsNavigatingSuggestions(false);
      if (editorRef.current) {
        editorRef.current.focus();
      }
    },
    [activeBuffer, text, cursorPos, updateTextWithHistory, triggerAudio]
  );

  // Append next-character / kar suggestion directly at caret
  const handleSelectChar = useCallback(
    (char: string) => {
      triggerAudio(false);
      const insertPos = Math.max(
        0,
        Math.min(text.length, editorRef.current?.selectionStart ?? cursorPos)
      );
      const before = text.slice(0, insertPos);
      const after = text.slice(insertPos);

      const lastChar = before.slice(-1);
      const isConsonant = /[\u0995-\u09B9\u09DC-\u09DF]/.test(lastChar);

      let nextText = '';
      let nextCursor = insertPos;

      if (isConsonant && char.length > 1 && (char.startsWith(lastChar) || char.includes('্'))) {
        nextText = before.slice(0, -1) + char + after;
        nextCursor = insertPos - 1 + char.length;
      } else {
        nextText = before + char + after;
        nextCursor = insertPos + char.length;
      }

      updateTextWithHistory(nextText, nextCursor);
      if (editorRef.current) {
        editorRef.current.focus();
      }
    },
    [text, cursorPos, updateTextWithHistory, triggerAudio]
  );

  // Smart punctuation insertion at caret
  const handleInsertPunctuation = useCallback(
    (punc: string, options?: { raw?: boolean; noSpace?: boolean }) => {
      triggerAudio(true);

      let committedWord = '';
      let insertPos = editorRef.current?.selectionStart ?? cursorPos;

      if (activeBuffer) {
        committedWord =
          wordCandidates[highlightedCandidateIndex]?.word ||
          wordCandidates[0]?.word ||
          composingBangla;
        insertPos = bufferInsertIndexRef.current;
        setActiveBuffer('');
        setHighlightedCandidateIndex(0);
      }

      const safePos = Math.max(0, Math.min(text.length, insertPos));
      let before = text.slice(0, safePos);
      const after = text.slice(safePos);

      if (committedWord) {
        before = before + committedWord;
      }

      let symbol = punc;
      let addTrailingSpace = autoSpacePunctuation && !options?.noSpace;

      if (punc === '“ ”') {
        if (!before || /\s$/.test(before)) {
          symbol = '“';
          addTrailingSpace = false;
        } else {
          symbol = '”';
        }
      } else if (punc === '‘ ’') {
        if (!before || /\s$/.test(before)) {
          symbol = '‘';
          addTrailingSpace = false;
        } else {
          symbol = '’';
        }
      } else if (punc === '( )') {
        if (!before || /\s$/.test(before)) {
          symbol = '(';
          addTrailingSpace = false;
        } else {
          symbol = ')';
        }
      } else if (punc === '.' || punc === '-') {
        addTrailingSpace = false;
      } else if (punc === '৳') {
        const needsPrecedingSpace =
          before.length > 0 && !/\s$/.test(before) && !/[0-9]/.test(before.slice(-1));
        const insertSymbol = needsPrecedingSpace ? ' ৳' : '৳';
        const nextText = before + insertSymbol + after;
        updateTextWithHistory(nextText, before.length + insertSymbol.length);
        return;
      }

      if (
        /^[।,\?!:;—॥…]$/.test(symbol) ||
        symbol === '”' ||
        symbol === '’' ||
        symbol === ')'
      ) {
        before = before.trimEnd();
      }

      const punctuationChunk = symbol + (addTrailingSpace ? ' ' : '');
      const nextText = before + punctuationChunk + after;
      const nextCursor = before.length + punctuationChunk.length;

      updateTextWithHistory(nextText, nextCursor);
      if (editorRef.current) {
        editorRef.current.focus();
      }
    },
    [
      activeBuffer,
      cursorPos,
      text,
      wordCandidates,
      highlightedCandidateIndex,
      composingBangla,
      autoSpacePunctuation,
      updateTextWithHistory,
      triggerAudio,
    ]
  );

  const handleTextChange = useCallback(
    (newText: string) => {
      updateTextWithHistory(newText, newText.length);
      if (!newText) {
        setActiveBuffer('');
      }
    },
    [updateTextWithHistory]
  );

  const handleDownloadText = useCallback(() => {
    if (!text.trim()) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BangKey_Doc_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [text]);

  // Virtual Keyboard Press Handler (handles both Phonetic & English modes)
  const handleVirtualKeyPress = useCallback(
    (key: KeyDefinition) => {
      triggerAudio(key.type === 'action' || key.type === 'space' || key.type === 'enter');

      if (key.type === 'action' || key.type === 'modifier') {
        return;
      }

      // 1. Backspace
      if (key.type === 'backspace' || key.code === 'Backspace') {
        if (activeBuffer.length > 0) {
          setActiveBuffer(prev => prev.slice(0, -1));
          setHighlightedCandidateIndex(0);
        } else {
          const currentPos = editorRef.current?.selectionStart ?? cursorPos;
          const currentEnd = editorRef.current?.selectionEnd ?? currentPos;
          if (currentEnd > currentPos) {
            const nextText = text.slice(0, currentPos) + text.slice(currentEnd);
            updateTextWithHistory(nextText, currentPos);
          } else if (currentPos > 0) {
            const nextText = text.slice(0, currentPos - 1) + text.slice(currentPos);
            updateTextWithHistory(nextText, currentPos - 1);
          }
        }
        return;
      }

      // 2. Enter
      if (key.type === 'enter' || key.code === 'Enter') {
        if (activeBuffer) {
          const topCandidate =
            wordCandidates[highlightedCandidateIndex]?.word ||
            wordCandidates[0]?.word ||
            composingBangla;
          const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
          const before = text.slice(0, insertIdx);
          const after = text.slice(insertIdx);
          const nextText = before + topCandidate + '\n' + after;
          updateTextWithHistory(nextText, before.length + topCandidate.length + 1);
          setActiveBuffer('');
          setHighlightedCandidateIndex(0);
        } else {
          const currentPos = Math.max(
            0,
            Math.min(text.length, editorRef.current?.selectionStart ?? cursorPos)
          );
          const nextText = text.slice(0, currentPos) + '\n' + text.slice(currentPos);
          updateTextWithHistory(nextText, currentPos + 1);
        }
        return;
      }

      // 3. Space
      if (key.type === 'space' || key.code === 'Space') {
        if (activeBuffer) {
          const topCandidate =
            wordCandidates[highlightedCandidateIndex]?.word ||
            wordCandidates[0]?.word ||
            composingBangla;
          handleSelectWord(topCandidate);
        } else {
          const currentPos = Math.max(
            0,
            Math.min(text.length, editorRef.current?.selectionStart ?? cursorPos)
          );
          const nextText = text.slice(0, currentPos) + ' ' + text.slice(currentPos);
          updateTextWithHistory(nextText, currentPos + 1);
        }
        return;
      }

      // 4. Direct English mode typing
      if (mode === 'english') {
        insertTextAtCaret(key.primary, false);
        return;
      }

      // 5. Dedicated Punctuation keys in Phonetic mode
      if (
        key.code === 'Period' ||
        key.code === 'Comma' ||
        key.code === 'TakaSign' ||
        key.primary === '।' ||
        key.primary === ',' ||
        key.primary === '?' ||
        key.primary === '!' ||
        key.primary === '৳' ||
        key.primary === ';' ||
        key.primary === ':'
      ) {
        const puncToInsert = key.primary === '.' || key.code === 'Period' ? '।' : key.primary;
        handleInsertPunctuation(puncToInsert);
        return;
      }

      // 6. Phonetic Latin input (case-preserving for Avro retroflexes)
      if (/^[a-zA-Z]$/.test(key.primary)) {
        if (activeBuffer === '') {
          bufferInsertIndexRef.current = editorRef.current?.selectionStart ?? cursorPos;
        }
        setActiveBuffer(prev => prev + key.primary);
        setHighlightedCandidateIndex(0);
      } else {
        if (activeBuffer) {
          const topCandidate =
            wordCandidates[highlightedCandidateIndex]?.word ||
            wordCandidates[0]?.word ||
            composingBangla;
          const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
          const before = text.slice(0, insertIdx);
          const after = text.slice(insertIdx);
          const nextText = before + topCandidate + key.primary + after;
          updateTextWithHistory(
            nextText,
            before.length + topCandidate.length + key.primary.length
          );
          setActiveBuffer('');
          setHighlightedCandidateIndex(0);
        } else {
          insertTextAtCaret(key.primary, false);
        }
      }
    },
    [
      mode,
      activeBuffer,
      cursorPos,
      text,
      wordCandidates,
      composingBangla,
      highlightedCandidateIndex,
      handleInsertPunctuation,
      handleSelectWord,
      insertTextAtCaret,
      updateTextWithHistory,
      triggerAudio,
    ]
  );

  // Physical Keyboard Interception inside Editor
  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Space toggles Bangla Phonetic <-> English seamlessly
    if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
      e.preventDefault();
      handleModeChange(mode === 'phonetic' ? 'english' : 'phonetic');
      return;
    }

    // Undo / Redo shortcuts work in both modes
    if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')) {
      e.preventDefault();
      if (e.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) {
      e.preventDefault();
      handleRedo();
      return;
    }

    if (mode !== 'phonetic') {
      triggerAudio(false);
      return;
    }

    if (wordCandidates.length > 0) {
      if (e.key === 'Tab') {
        e.preventDefault();
        setIsNavigatingSuggestions(true);
        setHighlightedCandidateIndex(prev => (prev + 1) % Math.min(wordCandidates.length, 8));
        return;
      }
      if (activeBuffer && wordCandidates.length > 1) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          setIsNavigatingSuggestions(true);
          setHighlightedCandidateIndex(prev => (prev + 1) % Math.min(wordCandidates.length, 8));
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          setIsNavigatingSuggestions(true);
          setHighlightedCandidateIndex(
            prev => (prev - 1 + Math.min(wordCandidates.length, 8)) % Math.min(wordCandidates.length, 8)
          );
          return;
        }
      } else if (isNavigatingSuggestions) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          setHighlightedCandidateIndex(prev => (prev + 1) % Math.min(wordCandidates.length, 8));
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          setHighlightedCandidateIndex(
            prev => (prev - 1 + Math.min(wordCandidates.length, 8)) % Math.min(wordCandidates.length, 8)
          );
          return;
        }
      }
    }

    if (e.key === 'Escape') {
      if (activeBuffer) {
        e.preventDefault();
        setActiveBuffer('');
        setHighlightedCandidateIndex(0);
        setIsNavigatingSuggestions(false);
        return;
      }
      if (isNavigatingSuggestions) {
        e.preventDefault();
        setIsNavigatingSuggestions(false);
        setHighlightedCandidateIndex(0);
        return;
      }
    }

    if (e.key === ' ' || e.code === 'Space') {
      if (activeBuffer) {
        e.preventDefault();
        const topCandidate =
          wordCandidates[highlightedCandidateIndex]?.word ||
          wordCandidates[0]?.word ||
          composingBangla;
        handleSelectWord(topCandidate);
        return;
      }
      if (isNavigatingSuggestions && wordCandidates[highlightedCandidateIndex]) {
        e.preventDefault();
        handleSelectWord(wordCandidates[highlightedCandidateIndex].word);
        return;
      }
    }

    if (e.key === 'Enter') {
      if (activeBuffer) {
        e.preventDefault();
        triggerAudio(true);
        const topCandidate =
          wordCandidates[highlightedCandidateIndex]?.word ||
          wordCandidates[0]?.word ||
          composingBangla;
        const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
        const before = text.slice(0, insertIdx);
        const after = text.slice(insertIdx);
        const nextText = before + topCandidate + '\n' + after;
        updateTextWithHistory(nextText, before.length + topCandidate.length + 1);
        setActiveBuffer('');
        setHighlightedCandidateIndex(0);
        setIsNavigatingSuggestions(false);
        return;
      }
      if (isNavigatingSuggestions && wordCandidates[highlightedCandidateIndex]) {
        e.preventDefault();
        handleSelectWord(wordCandidates[highlightedCandidateIndex].word);
        return;
      }
    }

    if (e.key === 'Backspace' && activeBuffer.length > 0) {
      e.preventDefault();
      triggerAudio(false);
      setActiveBuffer(prev => prev.slice(0, -1));
      setHighlightedCandidateIndex(0);
      setIsNavigatingSuggestions(false);
      return;
    }

    if (/^[1-9]$/.test(e.key) && (activeBuffer || isNavigatingSuggestions) && wordCandidates.length > 0) {
      const idx = parseInt(e.key, 10) - 1;
      if (wordCandidates[idx]) {
        e.preventDefault();
        handleSelectWord(wordCandidates[idx].word);
        return;
      }
    }

    if (/^[a-zA-Z]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      triggerAudio(false);
      if (activeBuffer === '') {
        bufferInsertIndexRef.current = e.currentTarget.selectionStart ?? cursorPos;
      }
      setActiveBuffer(prev => prev + e.key);
      setHighlightedCandidateIndex(0);
      return;
    }

    if (e.key === '.') {
      e.preventDefault();
      triggerAudio(true);
      if (!activeBuffer && (text.endsWith('। ') || text.endsWith('।'))) {
        updateTextWithHistory(text.replace(/[। ]+$/, '.'));
        return;
      }
      if (!activeBuffer && text.endsWith('.')) {
        updateTextWithHistory(text.slice(0, -1) + '…');
        return;
      }
      if (!activeBuffer && text.endsWith('…')) {
        updateTextWithHistory(text.slice(0, -1) + '॥ ');
        return;
      }
      handleInsertPunctuation('।');
      return;
    }

    const directPunctMap: Record<string, string> = {
      ',': ',',
      '?': '?',
      '!': '!',
      $: '৳',
      ':': ':',
      ';': ';',
      '"': '“ ”',
      "'": '‘ ’',
      '(': '(',
      ')': ')',
    };
    if (directPunctMap[e.key]) {
      e.preventDefault();
      handleInsertPunctuation(directPunctMap[e.key]);
      return;
    }

    if (e.key === '-') {
      if (!activeBuffer && text.endsWith('-')) {
        e.preventDefault();
        triggerAudio(true);
        updateTextWithHistory(text.slice(0, -1) + '— ');
        return;
      }
      if (activeBuffer) {
        e.preventDefault();
        const topCandidate = wordCandidates[0]?.word || composingBangla;
        const insertIdx = Math.max(0, Math.min(text.length, bufferInsertIndexRef.current));
        const nextText = text.slice(0, insertIdx) + topCandidate + '-' + text.slice(insertIdx);
        updateTextWithHistory(nextText, insertIdx + topCandidate.length + 1);
        setActiveBuffer('');
        return;
      }
    }

    triggerAudio(false);
  };

  const handleUpdateThemeProperty = <K extends keyof ThemeConfig>(
    key: K,
    value: ThemeConfig[K]
  ) => {
    setActiveTheme(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleUpdateRumbleSettings = (patch: Partial<VoiceRumbleSettings>) => {
    setVoiceRumbleSettings(prev => ({ ...prev, ...patch }));
  };

  const handleAddDictionaryEntry = (shortcut: string, expansion: string) => {
    const newEntry: CustomDictionaryEntry = {
      id: Date.now().toString(),
      shortcut: shortcut.toLowerCase().trim(),
      expansion: expansion.trim(),
      createdAt: Date.now(),
    };
    setCustomDictionary(prev => [newEntry, ...prev]);
  };

  const handleDeleteDictionaryEntry = (id: string) => {
    setCustomDictionary(prev => prev.filter(entry => entry.id !== id));
  };

  const handleImportDictionaryEntries = useCallback((imported: CustomDictionaryEntry[]) => {
    setCustomDictionary(prev => {
      const existingShortcuts = new Set(prev.map(i => i.shortcut.toLowerCase()));
      const filteredNew = imported.filter(i => !existingShortcuts.has(i.shortcut.toLowerCase()));
      const combined = [...filteredNew, ...prev];
      localStorage.setItem('bangla_keyboard_dictionary', JSON.stringify(combined));
      return combined;
    });
  }, []);

  let widthClass = 'max-w-4xl';
  if (windowWidth === 'compact') {
    widthClass = 'max-w-2xl';
  } else if (windowWidth === 'wide') {
    widthClass = 'max-w-5xl';
  } else if (windowWidth === 'full') {
    widthClass = 'max-w-full';
  }

  return (
    <div
      id="bangla-keyboard-app"
      className="min-h-screen flex flex-col items-center justify-center p-2 sm:p-4 md:p-6 transition-colors duration-200 relative font-sans overflow-x-hidden"
      style={{
        backgroundColor: activeTheme.bgColor,
        color: activeTheme.keyText,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* Subtle Ambient Glass Depth Layer */}
      {activeTheme.isGlass && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute -top-32 -left-24 w-96 h-96 rounded-full blur-3xl opacity-12"
            style={{ backgroundColor: activeTheme.accentColor }}
          />
          <div
            className="absolute -bottom-36 right-0 w-[440px] h-[340px] rounded-full blur-3xl opacity-10"
            style={{ backgroundColor: activeTheme.accentColor }}
          />
        </div>
      )}

      {/* Main BangKey Studio Container */}
      <main
        id="windows-main-window"
        className={`w-full rounded-3xl overflow-hidden border flex flex-col z-10 transition-all duration-200 ${widthClass}`}
        style={{
          backgroundColor: activeTheme.windowBg,
          borderColor: activeTheme.keyBorder,
          backdropFilter: activeTheme.backdropBlur || 'none',
          WebkitBackdropFilter: activeTheme.backdropBlur || 'none',
          boxShadow: activeTheme.isGlass
            ? '0 24px 64px -16px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)'
            : activeTheme.hasShadow
            ? '0 12px 32px rgba(0, 0, 0, 0.12)'
            : 'none',
        }}
      >
        {/* 1. Calm 3-Zone Header */}
        <TitleBar
          theme={activeTheme}
          mode={mode}
          onModeChange={handleModeChange}
          isSoundEnabled={isSoundEnabled}
          onSoundToggle={() => setIsSoundEnabled(prev => !prev)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenCardExport={() => setIsCardExportOpen(true)}
          onOpenChitiLikhun={() => setIsChitiLikhunOpen(true)}
          onDownloadText={handleDownloadText}
          onLaunchMiniBar={handleLaunchMiniBar}
          onOpenDesktopAnywhere={() => setIsDesktopAnywhereOpen(true)}
          isMiniBarActive={!!pipWindow || isInlineMiniBarOpen}
          hasText={text.trim().length > 0}
        />

        {/* 2. Caret-Spliced Writing Canvas */}
        <EditorArea
          theme={activeTheme}
          text={text}
          onTextChange={handleTextChange}
          activeBuffer={activeBuffer}
          composingBangla={composingBangla}
          bufferInsertIndex={bufferInsertIndexRef.current}
          onKeyDown={handleEditorKeyDown}
          editorRef={editorRef}
          onCopyNotification={handleAddClipboardItem}
          isCollapsed={isEditorCollapsed}
          onToggleCollapse={() => setIsEditorCollapsed(prev => !prev)}
          onCursorChange={setCursorPos}
          canUndo={undoStack.length > 0}
          canRedo={redoStack.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />

        {/* 3. Gboard Live Voice Dictation & Rumble Bar (Docked dynamically when active) */}
        <VoiceDictationOverlay
          theme={activeTheme}
          isGlobalVoice={isGlobalVoiceLaunch}
          isListening={voiceDictation.isListening}
          isProcessing={voiceDictation.isProcessing}
          isSpeaking={voiceDictation.isSpeaking}
          energy={voiceDictation.energy}
          bars={voiceDictation.bars}
          rumblePulseTick={voiceDictation.rumblePulseTick}
          livePreview={voiceDictation.livePreview}
          durationSeconds={voiceDictation.durationSeconds}
          error={voiceDictation.error}
          rumbleSettings={voiceRumbleSettings}
          onUpdateRumbleSettings={handleUpdateRumbleSettings}
          onStopAndCommit={voiceDictation.stopListening}
          onCancel={voiceDictation.cancelListening}
          onClearError={voiceDictation.clearError}
        />

        {/* 4. Gboard Predictions & Thumb-Zone Utility Bar */}
        <PredictionBar
          theme={activeTheme}
          mode={mode}
          candidates={wordCandidates}
          nextCharSuggestions={nextCharSuggestions}
          activeBuffer={activeBuffer}
          highlightedIndex={highlightedCandidateIndex}
          clipboardCount={clipboardHistory.length}
          isVoiceListening={voiceDictation.isListening}
          isVoiceProcessing={voiceDictation.isProcessing}
          onSelectWord={handleSelectWord}
          onSelectChar={handleSelectChar}
          onInsertPunctuation={handleInsertPunctuation}
          onToggleVoice={handleToggleVoice}
          onOpenClipboard={() => setIsClipboardOpen(true)}
          onOpenEmoji={() => setIsEmojiOpen(true)}
          onOpenJuktoborno={() => setIsJuktobornoOpen(true)}
          onOpenDictionary={() => setIsDictionaryOpen(true)}
        />

        {/* 5. Upgraded Gboard Virtual Keyboard (Trackpad Spacebar + Swipe-Delete Backspace) */}
        <VirtualKeyboard
          theme={activeTheme}
          mode={mode}
          onModeToggle={() => handleModeChange(mode === 'phonetic' ? 'english' : 'phonetic')}
          onKeyPress={handleVirtualKeyPress}
          onMoveCursor={handleMoveCursor}
          onDeleteWord={handleDeleteWord}
          onOpenJuktoborno={() => setIsJuktobornoOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenEmoji={() => setIsEmojiOpen(true)}
          showSubLabels={showSubLabels}
          scale={keyboardScale}
        />

        {/* Quiet Minimal Footer */}
        <footer
          id="keyboard-status-bar"
          className="px-4 py-1.5 flex items-center justify-between text-[11px] border-t select-none opacity-70"
          style={{
            backgroundColor: activeTheme.headerBg,
            borderColor: activeTheme.keyBorder,
            color: activeTheme.keySubText,
          }}
        >
          <span className="font-bangla">
            {mode === 'phonetic'
              ? 'F12 ভাষা পরিবর্তন • স্পেসবার স্লাইড: কার্সর • ব্যাকস্পেস বামে স্লাইড: শব্দ মুছুন'
              : 'English Mode • Press F12 for বাংলা'}
          </span>
          <span className="hidden sm:inline">{activeTheme.name}</span>
        </footer>
      </main>

      {/* Instant F12 Language Switch Toast */}
      {modeToast && (
        <div
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-2xl text-xs font-bold font-bangla shadow-2xl border backdrop-blur-md pointer-events-none"
          style={{
            backgroundColor: activeTheme.accentColor,
            color: activeTheme.accentText,
            borderColor: 'rgba(255,255,255,0.22)',
          }}
        >
          {modeToast}
        </div>
      )}

      {/* Always-On-Top Document Picture-in-Picture Portal OR Inline Mini-Bar Fallback */}
      {pipWindow &&
        !pipWindow.closed &&
        createPortal(
          <FloatingMiniBar
            theme={activeTheme}
            mode={mode}
            onModeToggle={() => handleModeChange(mode === 'phonetic' ? 'english' : 'phonetic')}
            text={text}
            onTextChange={handleTextChange}
            activeBuffer={activeBuffer}
            composingBangla={composingBangla}
            bufferInsertIndex={bufferInsertIndexRef.current}
            candidates={wordCandidates}
            highlightedIndex={highlightedCandidateIndex}
            onSelectWord={handleSelectWord}
            onKeyDown={handleEditorKeyDown}
            onCursorChange={setCursorPos}
            onCopyNotification={handleAddClipboardItem}
            isVoiceListening={voiceDictation.isListening}
            onToggleVoice={handleToggleVoice}
            onCloseMiniBar={handleCloseMiniBar}
            isPipWindow={true}
          />,
          pipWindow.document.body
        )}

      {!pipWindow && isInlineMiniBarOpen && (
        <FloatingMiniBar
          theme={activeTheme}
          mode={mode}
          onModeToggle={() => handleModeChange(mode === 'phonetic' ? 'english' : 'phonetic')}
          text={text}
          onTextChange={handleTextChange}
          activeBuffer={activeBuffer}
          composingBangla={composingBangla}
          bufferInsertIndex={bufferInsertIndexRef.current}
          candidates={wordCandidates}
          highlightedIndex={highlightedCandidateIndex}
          onSelectWord={handleSelectWord}
          onKeyDown={handleEditorKeyDown}
          onCursorChange={setCursorPos}
          onCopyNotification={handleAddClipboardItem}
          isVoiceListening={voiceDictation.isListening}
          onToggleVoice={handleToggleVoice}
          onCloseMiniBar={handleCloseMiniBar}
          isPipWindow={false}
        />
      )}

      {/* Desktop Anywhere Hub Modal */}
      <DesktopAnywhereModal
        isOpen={isDesktopAnywhereOpen}
        onClose={() => setIsDesktopAnywhereOpen(false)}
        theme={activeTheme}
        isPipSupported={isPipSupported}
        isMiniBarActive={!!pipWindow || isInlineMiniBarOpen}
        onLaunchMiniBar={handleLaunchMiniBar}
      />

      {/* Modals & Drawers */}
      <JuktobornoDrawer
        isOpen={isJuktobornoOpen}
        onClose={() => setIsJuktobornoOpen(false)}
        onInsertGlyph={glyph => {
          triggerAudio(false);
          insertTextAtCaret(glyph, false);
        }}
        theme={activeTheme}
      />

      <ClipboardDrawer
        isOpen={isClipboardOpen}
        onClose={() => setIsClipboardOpen(false)}
        items={clipboardHistory}
        onInsertItem={clip => {
          triggerAudio(false);
          insertTextAtCaret(clip, true);
        }}
        onAddItem={handleAddClipboardItem}
        onTogglePin={handleTogglePinClip}
        onDeleteItem={handleDeleteClip}
        onClearUnpinned={handleClearUnpinnedClips}
        theme={activeTheme}
      />

      <ThemeCustomizerModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        activeTheme={activeTheme}
        onSelectTheme={setActiveTheme}
        onUpdateThemeProperty={handleUpdateThemeProperty}
        showSubLabels={showSubLabels}
        onToggleSubLabels={() => setShowSubLabels(prev => !prev)}
        soundStyle={soundStyle}
        onChangeSoundStyle={setSoundStyle}
        keyboardScale={keyboardScale}
        onChangeKeyboardScale={setKeyboardScale}
        windowWidth={windowWidth}
        onChangeWindowWidth={setWindowWidth}
        rumbleSettings={voiceRumbleSettings}
        onUpdateRumbleSettings={handleUpdateRumbleSettings}
      />

      <EmojiPickerDrawer
        isOpen={isEmojiOpen}
        onClose={() => setIsEmojiOpen(false)}
        onSelectEmoji={em => {
          triggerAudio(false);
          insertTextAtCaret(em, false);
        }}
        theme={activeTheme}
      />

      <DictionaryModal
        isOpen={isDictionaryOpen}
        onClose={() => setIsDictionaryOpen(false)}
        entries={customDictionary}
        onAddEntry={handleAddDictionaryEntry}
        onDeleteEntry={handleDeleteDictionaryEntry}
        onImportEntries={handleImportDictionaryEntries}
        theme={activeTheme}
      />

      <CardExportModal
        isOpen={isCardExportOpen}
        onClose={() => setIsCardExportOpen(false)}
        text={text}
        theme={activeTheme}
        onOpenChitiLikhun={() => {
          setIsChitiFromCard(true);
          setIsCardExportOpen(false);
          setIsChitiLikhunOpen(true);
        }}
      />

      <ChitiLikhunModal
        isOpen={isChitiLikhunOpen}
        onClose={() => {
          setIsChitiLikhunOpen(false);
          setIsChitiFromCard(false);
        }}
        initialText={text}
        theme={activeTheme}
        isMesmerizingEntrance={isChitiFromCard}
      />

      <OfflineIndicator />
    </div>
  );
}
