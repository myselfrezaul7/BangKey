import React from 'react';
import {
  X,
  Palette,
  Sliders,
  Volume2,
  Maximize2,
  Vibrate,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  KeyboardScale,
  RumbleIntensity,
  ThemeConfig,
  VoiceRumbleSettings,
  WindowWidth,
} from '../types';
import { THEME_PRESETS } from '../data/themes';
import { PWAInstallButton } from './PWAInstallButton';
import { triggerVoiceRumble, warmAudioContext } from '../utils/audio';

interface ThemeCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeTheme: ThemeConfig;
  onSelectTheme: (theme: ThemeConfig) => void;
  onUpdateThemeProperty: <K extends keyof ThemeConfig>(key: K, value: ThemeConfig[K]) => void;
  showSubLabels: boolean;
  onToggleSubLabels: () => void;
  soundStyle: 'mechanical' | 'soft' | 'bubble';
  onChangeSoundStyle: (style: 'mechanical' | 'soft' | 'bubble') => void;
  keyboardScale: KeyboardScale;
  onChangeKeyboardScale: (scale: KeyboardScale) => void;
  windowWidth: WindowWidth;
  onChangeWindowWidth: (width: WindowWidth) => void;
  rumbleSettings: VoiceRumbleSettings;
  onUpdateRumbleSettings: (patch: Partial<VoiceRumbleSettings>) => void;
}

const ACCENT_SWATCHES = [
  '#38bdf8',
  '#1a73e8',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#a855f7',
];

export const ThemeCustomizerModal: React.FC<ThemeCustomizerModalProps> = ({
  isOpen,
  onClose,
  activeTheme,
  onSelectTheme,
  onUpdateThemeProperty,
  showSubLabels,
  onToggleSubLabels,
  soundStyle,
  onChangeSoundStyle,
  keyboardScale,
  onChangeKeyboardScale,
  windowWidth,
  onChangeWindowWidth,
  rumbleSettings,
  onUpdateRumbleSettings,
}) => {
  if (!isOpen) return null;

  const handleTestRumble = () => {
    warmAudioContext();
    triggerVoiceRumble('start', rumbleSettings, 0.85);
    setTimeout(() => {
      triggerVoiceRumble('peak', rumbleSettings, 0.9);
    }, 180);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="theme-customizer-modal"
        className="w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[86vh]"
        style={{
          backgroundColor: activeTheme.windowBg,
          borderColor: activeTheme.keyBorder,
          color: activeTheme.keyText,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: activeTheme.headerBg, borderColor: activeTheme.keyBorder }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: `${activeTheme.accentColor}20`,
                color: activeTheme.accentColor,
              }}
            >
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-bangla">সেটিংস ও কাস্টমাইজেশন</h2>
              <p className="text-xs opacity-65 font-bangla">
                থিম, কীবোর্ড লেআউট ও জি-বোর্ড ভয়েস রাম্বল নিয়ন্ত্রণ করুন
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: activeTheme.keySubText }}
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-6">
          {/* 1. Gboard Voice Rumble Settings */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Vibrate className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
                <h3 className="text-sm font-bold font-bangla">
                  জি-বোর্ড ভয়েস রাম্বল (কথা বলার সময় ফিডব্যাক)
                </h3>
              </div>

              <button
                type="button"
                onClick={handleTestRumble}
                className="px-3 h-8 rounded-xl text-xs font-semibold font-bangla flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
                style={{
                  backgroundColor: activeTheme.accentColor,
                  color: activeTheme.accentText,
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>রাম্বল টেস্ট করুন</span>
              </button>
            </div>

            <div
              className="rounded-2xl border p-4 flex flex-col gap-3.5"
              style={{ backgroundColor: activeTheme.cardBg, borderColor: activeTheme.keyBorder }}
            >
              {/* Toggle: Mobile Haptic Rumble */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs sm:text-sm font-semibold font-bangla">
                    হ্যাপটিক ভাইব্রেশন রাম্বল
                  </div>
                  <div className="text-[11px] opacity-65 font-bangla">
                    কথা শুরু, কণ্ঠের ছন্দ ও বাক্য বসানোর সময় সূক্ষ্ম ভাইব্রেশন (মোবাইলে)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRumbleSettings({ hapticRumble: !rumbleSettings.hapticRumble })
                  }
                  className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center"
                  style={{
                    backgroundColor: rumbleSettings.hapticRumble
                      ? activeTheme.accentColor
                      : activeTheme.actionKeyBg,
                  }}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      rumbleSettings.hapticRumble ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: Visual Reactive Rumble */}
              <div
                className="flex items-center justify-between gap-3 pt-3 border-t"
                style={{ borderColor: activeTheme.keyBorder }}
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold font-bangla">
                    ভিজ্যুয়াল রাম্বল ও লাইভ ওয়েভফর্ম
                  </div>
                  <div className="text-[11px] opacity-65 font-bangla">
                    কণ্ঠের তীব্রতা অনুযায়ী মাইক অরব ও ওয়েভফর্মের প্রাণবন্ত কম্পন
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRumbleSettings({ visualRumble: !rumbleSettings.visualRumble })
                  }
                  className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center"
                  style={{
                    backgroundColor: rumbleSettings.visualRumble
                      ? activeTheme.accentColor
                      : activeTheme.actionKeyBg,
                  }}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      rumbleSettings.visualRumble ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: Desktop Sub-Bass Cue */}
              <div
                className="flex items-center justify-between gap-3 pt-3 border-t"
                style={{ borderColor: activeTheme.keyBorder }}
              >
                <div>
                  <div className="text-xs sm:text-sm font-semibold font-bangla">
                    ডেস্কটপ বেস রাম্বল কিউ (অপশনাল)
                  </div>
                  <div className="text-[11px] opacity-65 font-bangla">
                    কম্পিউটারে ভাইব্রেশন না থাকায় মৃদু লো-ফ্রিকোয়েন্সি ট্যাকটাইল সাউন্ড
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateRumbleSettings({ bassCue: !rumbleSettings.bassCue })}
                  className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer shrink-0 flex items-center"
                  style={{
                    backgroundColor: rumbleSettings.bassCue
                      ? activeTheme.accentColor
                      : activeTheme.actionKeyBg,
                  }}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      rumbleSettings.bassCue ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Rumble Intensity */}
              <div
                className="flex items-center justify-between gap-3 pt-3 border-t"
                style={{ borderColor: activeTheme.keyBorder }}
              >
                <span className="text-xs sm:text-sm font-semibold font-bangla">রাম্বলের মাত্রা</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'gentle', label: 'মৃদু' },
                      { id: 'medium', label: 'মাঝারি' },
                      { id: 'strong', label: 'তীব্র' },
                    ] as { id: RumbleIntensity; label: string }[]
                  ).map(lvl => (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => onUpdateRumbleSettings({ intensity: lvl.id })}
                      className="px-3 h-8 rounded-xl text-xs font-bangla font-medium cursor-pointer transition-colors"
                      style={{
                        backgroundColor:
                          rumbleSettings.intensity === lvl.id
                            ? activeTheme.accentColor
                            : activeTheme.windowBg,
                        color:
                          rumbleSettings.intensity === lvl.id
                            ? activeTheme.accentText
                            : activeTheme.keyText,
                        border: `1px solid ${
                          rumbleSettings.intensity === lvl.id
                            ? activeTheme.accentColor
                            : activeTheme.keyBorder
                        }`,
                      }}
                    >
                      {lvl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Theme Presets */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
              <h3 className="text-sm font-bold font-bangla">থিম প্রিসেট</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {THEME_PRESETS.map(preset => {
                const isSelected = activeTheme.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectTheme(preset)}
                    className="p-3 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: preset.cardBg,
                      borderColor: isSelected ? activeTheme.accentColor : activeTheme.keyBorder,
                      color: preset.keyText,
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-lg shrink-0 border border-white/15"
                        style={{ backgroundColor: preset.accentColor }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{preset.name}</div>
                        <div className="text-[10.5px] opacity-70">
                          {preset.isGlass ? 'Material Glass' : 'Clean Matte'}
                        </div>
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0" style={{ color: preset.accentColor }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Accent Color Swatches */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bangla opacity-75">অ্যাকসেন্ট রঙ</span>
              <div className="flex items-center gap-2">
                {ACCENT_SWATCHES.map(swatch => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => onUpdateThemeProperty('accentColor', swatch)}
                    className="w-7 h-7 rounded-full cursor-pointer transition-transform hover:scale-110 flex items-center justify-center border-2"
                    style={{
                      backgroundColor: swatch,
                      borderColor:
                        activeTheme.accentColor === swatch ? '#ffffff' : 'transparent',
                    }}
                    aria-label={`Accent ${swatch}`}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* 3. Keyboard Ergonomics & Layout */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Maximize2 className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
              <h3 className="text-sm font-bold font-bangla">কীবোর্ডের আকার ও প্রস্থ</h3>
            </div>

            <div
              className="rounded-2xl border p-4 flex flex-col gap-4"
              style={{ backgroundColor: activeTheme.cardBg, borderColor: activeTheme.keyBorder }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bangla">কী-ক্যাপের উচ্চতা</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'compact', label: 'ছোট' },
                      { id: 'standard', label: 'স্বাভাবিক' },
                      { id: 'spacious', label: 'বড়' },
                    ] as { id: KeyboardScale; label: string }[]
                  ).map(s => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onChangeKeyboardScale(s.id)}
                      className="px-3 h-8 rounded-xl text-xs font-bangla cursor-pointer"
                      style={{
                        backgroundColor:
                          keyboardScale === s.id ? activeTheme.accentColor : activeTheme.windowBg,
                        color:
                          keyboardScale === s.id ? activeTheme.accentText : activeTheme.keyText,
                        border: `1px solid ${activeTheme.keyBorder}`,
                      }}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bangla">উইন্ডোর প্রস্থ</span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'compact', label: 'কমপ্যাক্ট' },
                      { id: 'standard', label: 'মাঝারি' },
                      { id: 'wide', label: 'প্রশস্ত' },
                    ] as { id: WindowWidth; label: string }[]
                  ).map(w => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onChangeWindowWidth(w.id)}
                      className="px-3 h-8 rounded-xl text-xs font-bangla cursor-pointer"
                      style={{
                        backgroundColor:
                          windowWidth === w.id ? activeTheme.accentColor : activeTheme.windowBg,
                        color: windowWidth === w.id ? activeTheme.accentText : activeTheme.keyText,
                        border: `1px solid ${activeTheme.keyBorder}`,
                      }}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-bangla">ফনেটিক সাব-লেবেল (ক, খ, া)</span>
                <button
                  type="button"
                  onClick={onToggleSubLabels}
                  className="w-12 h-7 rounded-full p-1 transition-colors cursor-pointer flex items-center"
                  style={{
                    backgroundColor: showSubLabels
                      ? activeTheme.accentColor
                      : activeTheme.actionKeyBg,
                  }}
                >
                  <span
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      showSubLabels ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 opacity-65" />
                  <span className="text-xs sm:text-sm font-bangla">
                    কী-ক্যাপের গোলাকার কোণা ({activeTheme.borderRadius}px)
                  </span>
                </div>
                <input
                  type="range"
                  min={6}
                  max={16}
                  value={activeTheme.borderRadius}
                  onChange={e => onUpdateThemeProperty('borderRadius', Number(e.target.value))}
                  className="w-32 accent-sky-400 cursor-pointer"
                />
              </div>
            </div>
          </section>

          {/* 4. Typing Sound Style */}
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
              <h3 className="text-sm font-bold font-bangla">টাইপিং সাউন্ড স্টাইল</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'soft', label: 'সফট ট্যাপ' },
                  { id: 'mechanical', label: 'মেকানিক্যাল' },
                  { id: 'bubble', label: 'বাবল পপ' },
                ] as const
              ).map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onChangeSoundStyle(s.id)}
                  className="h-10 rounded-xl text-xs font-bangla font-medium cursor-pointer border transition-colors"
                  style={{
                    backgroundColor:
                      soundStyle === s.id ? activeTheme.accentColor : activeTheme.cardBg,
                    color: soundStyle === s.id ? activeTheme.accentText : activeTheme.keyText,
                    borderColor:
                      soundStyle === s.id ? activeTheme.accentColor : activeTheme.keyBorder,
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </section>

          {/* 5. Single Clean Native PWA Install Card */}
          <PWAInstallButton theme={activeTheme} variant="full" />
        </div>
      </div>
    </div>
  );
};
