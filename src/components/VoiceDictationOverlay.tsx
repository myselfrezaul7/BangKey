import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, Square, X, Vibrate, Volume2, VolumeX, Loader2, AlertCircle } from 'lucide-react';
import { ThemeConfig, VoiceRumbleSettings } from '../types';

interface VoiceDictationOverlayProps {
  theme: ThemeConfig;
  isGlobalVoice?: boolean;
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  energy: number;
  bars: number[];
  rumblePulseTick: number;
  livePreview: string;
  durationSeconds: number;
  error: string | null;
  rumbleSettings: VoiceRumbleSettings;
  onUpdateRumbleSettings: (patch: Partial<VoiceRumbleSettings>) => void;
  onStopAndCommit: () => void;
  onCancel: () => void;
  onClearError: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const VoiceDictationOverlay: React.FC<VoiceDictationOverlayProps> = ({
  theme,
  isGlobalVoice = false,
  isListening,
  isProcessing,
  isSpeaking,
  energy,
  bars,
  rumblePulseTick,
  livePreview,
  durationSeconds,
  error,
  rumbleSettings,
  onUpdateRumbleSettings,
  onStopAndCommit,
  onCancel,
  onClearError,
}) => {
  const isVisible = isListening || isProcessing || !!error;
  if (!isVisible) return null;

  const visualRumbleEnabled = rumbleSettings.visualRumble;
  const rumbleScale = visualRumbleEnabled ? 1 + energy * 0.16 : 1;

  return (
    <AnimatePresence>
      <motion.div
        id="voice-dictation-bar"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.18 }}
        className="border-b px-3.5 py-3 select-none relative overflow-hidden"
        style={{
          backgroundColor: theme.suggestionBg,
          borderColor: isListening ? `${theme.accentColor}66` : theme.keyBorder,
          backdropFilter: theme.backdropBlur || 'none',
          WebkitBackdropFilter: theme.backdropBlur || 'none',
        }}
      >
        {/* Subtle audio-reactive ambient surface glow when speaking */}
        {isListening && visualRumbleEnabled && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-150"
            style={{
              opacity: isSpeaking ? Math.min(0.24, 0.08 + energy * 0.25) : 0.04,
              background: `radial-gradient(circle at 20% 50%, ${theme.accentColor}, transparent 68%)`,
            }}
          />
        )}

        {error && !isListening && !isProcessing ? (
          <div className="flex items-center justify-between gap-3 relative z-10">
            <div className="flex items-center gap-2 text-xs font-bangla text-rose-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={onClearError}
              className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
              style={{ color: theme.keySubText }}
              aria-label="বন্ধ করুন"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 relative z-10">
            <div className="flex items-center justify-between gap-3">
              {/* Left: Gboard Audio-Reactive Mic Orb with Micro-Rumble */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="relative flex items-center justify-center shrink-0">
                  {/* Outer expanding energy halo */}
                  {isListening && (
                    <motion.div
                      animate={{
                        scale: visualRumbleEnabled ? 1 + energy * 0.58 : 1.15,
                        opacity: isSpeaking ? 0.35 + energy * 0.35 : 0.14,
                      }}
                      transition={{ duration: 0.08 }}
                      className="absolute w-11 h-11 rounded-full pointer-events-none"
                      style={{ backgroundColor: theme.accentColor }}
                    />
                  )}

                  {/* Core Mic Button / Tactile Rumble Surface */}
                  <motion.button
                    type="button"
                    key={visualRumbleEnabled && isSpeaking ? `rumble-${rumblePulseTick}` : 'idle'}
                    animate={
                      isListening && visualRumbleEnabled && isSpeaking
                        ? {
                            scale: [rumbleScale, 1 + energy * 0.08, rumbleScale * 0.98],
                            x: [0, -1.5, 1.5, 0],
                          }
                        : { scale: 1, x: 0 }
                    }
                    transition={{ duration: 0.14 }}
                    onClick={isListening ? onStopAndCommit : undefined}
                    title={isListening ? 'কথা শেষ হলে ট্যাপ করুন' : 'রূপান্তর হচ্ছে...'}
                    className="relative z-10 w-11 h-11 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-colors"
                    style={{
                      backgroundColor: isProcessing ? theme.actionKeyBg : theme.accentColor,
                      color: isProcessing ? theme.keyText : theme.accentText,
                    }}
                  >
                    {isProcessing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </motion.button>
                </div>

                {/* Middle: Live Waveform + Interim Bangla Preview */}
                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {/* 12-Bar Audio-Reactive Waveform */}
                    <div
                      className="flex items-center gap-[3px] h-6 shrink-0"
                      aria-hidden="true"
                    >
                      {bars.map((val, idx) => (
                        <div
                          key={idx}
                          className="w-[3px] rounded-full transition-all duration-75"
                          style={{
                            height: `${Math.max(4, Math.round(val * 22))}px`,
                            backgroundColor: isProcessing
                              ? theme.keySubText
                              : isSpeaking
                              ? theme.accentColor
                              : `${theme.accentColor}77`,
                          }}
                        />
                      ))}
                    </div>

                    <span
                      className="text-xs font-semibold font-bangla tracking-wide"
                      style={{ color: theme.keyText }}
                    >
                      {isProcessing
                        ? 'বাংলায় সুন্দর করে সাজানো হচ্ছে...'
                        : isSpeaking
                        ? 'শুনছি (রাম্বল চালু)'
                        : 'কথা বলুন...'}
                    </span>

                    {isListening && (
                      <span
                        className="text-[11px] font-mono opacity-65 ml-auto sm:ml-0"
                        style={{ color: theme.keySubText }}
                      >
                        {formatTimer(durationSeconds)}
                      </span>
                    )}
                  </div>

                  <p
                    className="text-xs sm:text-sm font-bangla truncate mt-0.5"
                    style={{ color: livePreview ? theme.keyText : theme.keySubText }}
                  >
                    {livePreview || 'স্বাভাবিকভাবে বাংলায় বলুন — "দাঁড়ি", "কমা", "নতুন লাইন" বলা যাবে'}
                  </p>
                </div>
              </div>

              {/* Right: Quick Rumble Controls + Cancel / Done */}
              <div className="flex items-center gap-1.5 shrink-0">
                {isListening && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateRumbleSettings({ hapticRumble: !rumbleSettings.hapticRumble })
                      }
                      title={rumbleSettings.hapticRumble ? 'হ্যাপটিক রাম্বল চালু আছে' : 'হ্যাপটিক রাম্বল বন্ধ'}
                      className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer border"
                      style={{
                        backgroundColor: rumbleSettings.hapticRumble
                          ? `${theme.accentColor}22`
                          : theme.cardBg,
                        borderColor: rumbleSettings.hapticRumble
                          ? `${theme.accentColor}66`
                          : theme.keyBorder,
                        color: rumbleSettings.hapticRumble ? theme.accentColor : theme.keySubText,
                      }}
                    >
                      <Vibrate className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onUpdateRumbleSettings({ bassCue: !rumbleSettings.bassCue })}
                      title={
                        rumbleSettings.bassCue
                          ? 'ডেস্কটপ বেস রাম্বল চালু আছে'
                          : 'ডেস্কটপ বেস রাম্বল চালু করুন'
                      }
                      className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer border"
                      style={{
                        backgroundColor: rumbleSettings.bassCue
                          ? `${theme.accentColor}22`
                          : theme.cardBg,
                        borderColor: rumbleSettings.bassCue
                          ? `${theme.accentColor}66`
                          : theme.keyBorder,
                        color: rumbleSettings.bassCue ? theme.accentColor : theme.keySubText,
                      }}
                    >
                      {rumbleSettings.bassCue ? (
                        <Volume2 className="w-4 h-4" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={onCancel}
                      title="বাতিল করুন"
                      className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer border hover:bg-rose-500/15"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.keyBorder,
                        color: theme.keySubText,
                      }}
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={onStopAndCommit}
                      title={isGlobalVoice ? 'গ্লোবাল ভয়েস টাইপিং থামান' : 'থামুন ও টেক্সট বসান'}
                      className="h-9 px-3 rounded-xl flex items-center gap-1.5 text-xs font-semibold font-bangla cursor-pointer shadow-sm transition-transform active:scale-95"
                      style={{
                        backgroundColor: theme.accentColor,
                        color: theme.accentText,
                      }}
                    >
                      <Square className="w-3 h-3 fill-current" />
                      <span>{isGlobalVoice ? 'থামুন' : 'বসান'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
