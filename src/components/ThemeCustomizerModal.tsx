import React, { useState } from 'react';
import { Check, Layout, Maximize, Palette, Sliders, Type, Volume2, X } from 'lucide-react';
import { KeyboardScale, ThemeConfig, WindowWidth } from '../types';
import { THEME_PRESETS } from '../data/themes';
import { Switch } from './liquid-glass/controls/Switch';
import { GlassWorkspaceDialog } from './GlassWorkspaceDialog';
import { GlassSelect } from './liquid-glass/glass-select';
import { GlassTabs } from './liquid-glass/glass-tabs';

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
  keyboardScale?: KeyboardScale;
  onChangeKeyboardScale?: (scale: KeyboardScale) => void;
  windowWidth?: WindowWidth;
  onChangeWindowWidth?: (width: WindowWidth) => void;
}

type SettingsSection = 'appearance' | 'workspace' | 'typing';

const SETTINGS_SECTIONS = [
  { value: 'appearance', label: 'চেহারা', 'aria-label': 'Appearance' },
  { value: 'workspace', label: 'কীবোর্ড', 'aria-label': 'Workspace' },
  { value: 'typing', label: 'টাইপিং ও শব্দ', 'aria-label': 'Typing & sound' },
] as const;

const ACCENT_COLORS = [
  { name: 'Sky Blue', color: '#0284c7' },
  { name: 'Electric Cyan', color: '#38bdf8' },
  { name: 'Indigo Sleek', color: '#6366f1' },
  { name: 'Emerald Soft', color: '#10b981' },
  { name: 'Slate Graphite', color: '#64748b' },
  { name: 'Crimson Rose', color: '#f43f5e' },
  { name: 'Warm Amber', color: '#f59e0b' },
];

const KEYBOARD_SCALES: { id: KeyboardScale; label: string }[] = [
  { id: 'compact', label: 'ছোট' },
  { id: 'standard', label: 'সাধারণ' },
  { id: 'spacious', label: 'বড়' },
];

const sectionTitle = 'mb-2 flex items-center gap-2 text-xs font-semibold';
const sectionRule = 'border-b pb-4';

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
  keyboardScale = 'standard',
  onChangeKeyboardScale,
  windowWidth = 'standard',
  onChangeWindowWidth,
}) => {
  const [section, setSection] = useState<SettingsSection>('appearance');

  const headingStyle = { color: activeTheme.keySubText };
  const dialogSurface = activeTheme.isGlass
    ? `color-mix(in srgb, ${activeTheme.windowBg} 12%, ${activeTheme.bgColor})`
    : activeTheme.windowBg;
  const dialogBackdrop = activeTheme.isGlass ? activeTheme.backdropBlur || 'blur(18px) saturate(160%)' : 'none';
  const controlStyle = {
    backgroundColor: activeTheme.keyBg,
    borderColor: activeTheme.keyBorder,
    color: activeTheme.keyText,
  };

  return (
    <GlassWorkspaceDialog
      open={isOpen}
      onClose={onClose}
      labelledBy="theme-dialog-title"
      widthClass="!w-[min(42rem,calc(100vw-1rem))]"
    >
      <div
        id="theme-customizer-dialog"
        tabIndex={-1}
        className="workspace-dialog flex max-h-[min(44rem,calc(100dvh-1.5rem))] w-full flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: dialogSurface,
          borderColor: activeTheme.keyBorder,
          color: activeTheme.keyText,
          backdropFilter: dialogBackdrop,
          WebkitBackdropFilter: dialogBackdrop,
        }}
      >
        <header
          className="flex shrink-0 items-center justify-between gap-4 border-b px-4 py-3 sm:px-5"
          style={{ backgroundColor: dialogSurface, borderColor: activeTheme.keyBorder }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: activeTheme.accentColor, color: activeTheme.accentText }}
              aria-hidden="true"
            >
              <Sliders className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 id="theme-dialog-title" className="text-sm font-semibold">সেটিংস</h2>
              <p className="truncate text-xs" style={{ color: activeTheme.keySubText }}>
                থিম, কীবোর্ড ও টাইপিং পছন্দ
              </p>
            </div>
          </div>
          <button
            type="button"
            data-dialog-autofocus
            onClick={onClose}
            aria-label="সেটিংস বন্ধ করুন"
            title="সেটিংস বন্ধ করুন"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="shrink-0 border-b px-3 py-2 sm:px-4" style={{ borderColor: activeTheme.keyBorder }}>
          <GlassTabs<SettingsSection>
            aria-label="Settings sections"
            value={section}
            onValueChange={setSection}
            size="sm"
            className="w-full justify-between"
            options={SETTINGS_SECTIONS}
          />
        </div>

        <div
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"
          role="tabpanel"
          aria-label={SETTINGS_SECTIONS.find(item => item.value === section)?.['aria-label']}
        >
          {section === 'appearance' && (
            <div className="space-y-4">
              <section className={sectionRule} style={{ borderColor: activeTheme.keyBorder }}>
                <h3 className={sectionTitle} style={headingStyle}>
                  <Palette className="size-4" aria-hidden="true" />
                  থিম
                </h3>
                <GlassSelect
                  label="Theme preset"
                  value={activeTheme.id}
                  onValueChange={value => {
                    const preset = THEME_PRESETS.find(item => item.id === value);
                    if (preset) onSelectTheme(preset);
                  }}
                  options={THEME_PRESETS.map(preset => ({
                    value: preset.id,
                    label: (
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="size-3.5 shrink-0 rounded-full" style={{ backgroundColor: preset.accentColor }} />
                        <span className="truncate">{preset.name}</span>
                        <span className="ml-auto text-[11px] opacity-55">{preset.isGlass ? 'গ্লাস' : 'সলিড'}</span>
                      </span>
                    ),
                  }))}
                  className="w-full"
                />
              </section>

              <section className={sectionRule} style={{ borderColor: activeTheme.keyBorder }}>
                <h3 className={sectionTitle} style={headingStyle}>অ্যাকসেন্ট রং</h3>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Accent color">
                  {ACCENT_COLORS.map(color => {
                    const selected = activeTheme.accentColor.toLowerCase() === color.color.toLowerCase();
                    return (
                      <button
                        key={color.color}
                        type="button"
                        onClick={() => onUpdateThemeProperty('accentColor', color.color)}
                        aria-label={`${color.name} accent`}
                        aria-pressed={selected}
                        title={`${color.name} accent`}
                        className="flex size-8 cursor-pointer items-center justify-center rounded-full outline-none ring-offset-2 transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-sky-500"
                        style={{ backgroundColor: color.color, boxShadow: selected ? `0 0 0 2px ${activeTheme.windowBg}, 0 0 0 4px ${color.color}` : undefined }}
                      >
                        {selected && <Check className="size-4 text-white" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section>
                <h3 className={sectionTitle} style={headingStyle}>
                  <Type className="size-4" aria-hidden="true" />
                  বাংলা ফন্ট
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Bengali font">
                  {[
                    { value: 'Hind Siliguri', label: 'হিন্দ শিলিগুড়ি' },
                    { value: 'Noto Sans Bengali', label: 'নোটো সান্স' },
                  ].map(font => {
                    const selected = activeTheme.fontFamily === font.value;
                    return (
                      <button
                        key={font.value}
                        type="button"
                        onClick={() => onUpdateThemeProperty('fontFamily', font.value as ThemeConfig['fontFamily'])}
                        aria-pressed={selected}
                        className="min-h-10 cursor-pointer rounded-xl border px-3 py-2 text-left text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sky-500"
                        style={{
                          ...controlStyle,
                          backgroundColor: selected ? activeTheme.accentColor : activeTheme.keyBg,
                          color: selected ? activeTheme.accentText : activeTheme.keyText,
                        }}
                      >
                        <span className="font-bangla">{font.label}</span>
                        <span className="ml-1.5 text-xs opacity-70">({font.value})</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {section === 'workspace' && (
            <div className="space-y-4">
              {onChangeKeyboardScale && (
                <section className={sectionRule} style={{ borderColor: activeTheme.keyBorder }}>
                  <h3 className={sectionTitle} style={headingStyle}>
                    <Layout className="size-4" aria-hidden="true" />
                    কীবোর্ডের আকার
                  </h3>
                  <GlassTabs
                    aria-label="Keyboard size"
                    value={keyboardScale}
                    onValueChange={value => onChangeKeyboardScale(value as KeyboardScale)}
                    size="md"
                    className="w-full justify-between"
                    options={KEYBOARD_SCALES.map(scale => ({ value: scale.id, label: scale.label }))}
                  />
                  <p className="mt-2 text-xs" style={{ color: activeTheme.keySubText }}>
                    {keyboardScale === 'compact' && 'ছোট পর্দা বা ভাসমান ব্যবহারের জন্য'}
                    {keyboardScale === 'standard' && 'প্রতিদিনের ব্যবহারের ভারসাম্যপূর্ণ মাপ'}
                    {keyboardScale === 'spacious' && 'আরামদায়ক, বড় কীগুলোর জন্য'}
                  </p>
                </section>
              )}

              {onChangeWindowWidth && (
                <section>
                  <h3 className={sectionTitle} style={headingStyle}>
                    <Maximize className="size-4" aria-hidden="true" />
                    উইন্ডোর প্রস্থ
                  </h3>
                  <GlassSelect
                    label="Window width"
                    value={windowWidth}
                    onValueChange={value => { if (value) onChangeWindowWidth(value as WindowWidth); }}
                    options={[
                      { value: 'compact', label: 'কমপ্যাক্ট' },
                      { value: 'standard', label: 'স্ট্যান্ডার্ড' },
                      { value: 'wide', label: 'প্রশস্ত' },
                      { value: 'full', label: 'পূর্ণ প্রস্থ' },
                    ]}
                    className="w-full"
                    tempo="quick"
                  />
                </section>
              )}
            </div>
          )}

          {section === 'typing' && (
            <div className="space-y-4">
              <section className={sectionRule} style={{ borderColor: activeTheme.keyBorder }}>
                <h3 className={sectionTitle} style={headingStyle}>কী লেবেল</h3>
                <div className="flex min-h-14 items-center justify-between gap-4 rounded-xl border px-3 py-2.5" style={{ borderColor: activeTheme.keyBorder }}>
                  <Switch
                    checked={showSubLabels}
                    onChange={onToggleSubLabels}
                    label="ফনেটিক ইঙ্গিত"
                    description="কীগুলোর নিচে ইংরেজি উচ্চারণ দেখান"
                    color={activeTheme.accentColor}
                    theme={activeTheme.category === 'windows' ? 'light' : 'dark'}
                    size="sm"
                  />
                </div>
              </section>

              <section>
                <h3 className={sectionTitle} style={headingStyle}>
                  <Volume2 className="size-4" aria-hidden="true" />
                  কীপ্রেস অডিও
                </h3>
                <GlassTabs
                  aria-label="Keypress sound style"
                  value={soundStyle}
                  onValueChange={onChangeSoundStyle}
                  size="md"
                  className="w-full justify-between"
                  options={[
                    { value: 'mechanical', label: 'মেকানিক্যাল' },
                    { value: 'soft', label: 'সফট' },
                    { value: 'bubble', label: 'বাবল' },
                  ]}
                />
              </section>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 justify-end border-t px-4 py-3 sm:px-5" style={{ backgroundColor: dialogSurface, borderColor: activeTheme.keyBorder }}>
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 cursor-pointer rounded-full px-4 text-sm font-semibold outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
            style={{ backgroundColor: activeTheme.accentColor, color: activeTheme.accentText }}
          >
            সম্পন্ন
          </button>
        </footer>
      </div>
    </GlassWorkspaceDialog>
  );
};
