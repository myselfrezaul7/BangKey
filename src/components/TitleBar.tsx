import React from 'react';
import {
  BookMarked,
  BookOpen,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Palette,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GlassButton } from './liquid-glass/glass-button';
import { GlassTabs } from './liquid-glass/glass-tabs';
import {
  GlassMenu,
  GlassMenuCheckboxItem,
  GlassMenuContent,
  GlassMenuGroup,
  GlassMenuLabel,
  GlassMenuItem,
  GlassMenuRadioGroup,
  GlassMenuRadioItem,
  GlassMenuSeparator,
  GlassMenuSub,
  GlassMenuSubContent,
  GlassMenuSubTrigger,
  GlassMenuTrigger,
} from './liquid-glass/glass-menu';
import { KeyboardMode, KeyboardScale, ThemeConfig, WindowWidth } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleBarProps {
  theme: ThemeConfig;
  mode: KeyboardMode;
  onModeChange: (mode: KeyboardMode) => void;
  isSoundEnabled: boolean;
  onSoundToggle: () => void;
  onOpenSettings: () => void;
  onOpenJuktoborno: () => void;
  isDocked: boolean;
  onDockToggle: () => void;
  isMinimized: boolean;
  onMinimizeToggle: () => void;
  isMiniWidget?: boolean;
  onToggleMiniWidget?: () => void;
  onOpenDictionary?: () => void;
  onOpenCardExport?: () => void;
  keyboardScale: KeyboardScale;
  onKeyboardScaleChange: (scale: KeyboardScale) => void;
  windowWidth: WindowWidth;
  onWindowWidthChange: (width: WindowWidth) => void;
  isEditorCollapsed?: boolean;
  onToggleEditorCollapse?: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  theme,
  mode,
  onModeChange,
  isSoundEnabled,
  onSoundToggle,
  onOpenSettings,
  onOpenJuktoborno,
  isDocked,
  onDockToggle,
  isMinimized,
  onMinimizeToggle,
  isMiniWidget,
  onToggleMiniWidget,
  onOpenDictionary,
  onOpenCardExport,
  keyboardScale,
  onKeyboardScaleChange,
  windowWidth,
  onWindowWidthChange,
}) => {
  const iconButton = 'workspace-icon-button';
  return (
    <header id="windows-titlebar" className="workspace-titlebar" style={{
      backgroundColor: theme.headerBg,
      borderColor: theme.keyBorder,
      color: theme.keyText,
    }}>
      <div className="workspace-brand">
        <div className="workspace-mark" style={{ backgroundColor: theme.accentColor, color: theme.accentText }}>অ</div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="workspace-brand-title">Bangla Studio</span>
            <span className="workspace-brand-status" style={{ color: theme.keySubText }}>LOCAL</span>
          </div>
          <p className="workspace-brand-subtitle" style={{ color: theme.keySubText }}>BangKey · Bengali writing workspace</p>
        </div>
      </div>

      <div className="workspace-mode-switcher">
        <GlassTabs
          aria-label="Typing mode"
          value={mode}
          onValueChange={onModeChange}
          size="md"
          highlightClassName="bg-white dark:bg-slate-700"
          options={[
            { value: 'phonetic', label: <><span className="hidden sm:inline">ফনেটিক</span><span className="sm:hidden">ABC</span></> },
            { value: 'touch', label: <><span className="hidden sm:inline">বর্ণমালা</span><span className="sm:hidden">অ আ</span></> },
            { value: 'national', label: <><span className="hidden sm:inline">জাতীয়</span><span className="sm:hidden">জাতীয়</span></> },
          ]}
        />
      </div>

      <div className="workspace-toolbar" aria-label="Workspace actions">
        {onOpenDictionary && (
          <button id="titlebar-dictionary-btn" type="button" className={`${iconButton} workspace-compact-action`} onClick={onOpenDictionary} title="ব্যক্তিগত অভিধান" aria-label="ব্যক্তিগত অভিধান">
            <BookMarked aria-hidden="true" />
          </button>
        )}
        <button id="juktoborno-assistant-btn" type="button" className={`${iconButton} hidden sm:flex`} onClick={onOpenJuktoborno} title="যুক্তবর্ণ সহায়ক" aria-label="যুক্তবর্ণ সহায়ক">
          <BookOpen aria-hidden="true" />
        </button>
        <button id="sound-toggle-btn" type="button" className={`${iconButton} workspace-compact-action`} onClick={onSoundToggle} title={isSoundEnabled ? 'কীপ্রেস শব্দ বন্ধ করুন' : 'কীপ্রেস শব্দ চালু করুন'} aria-label={isSoundEnabled ? 'কীপ্রেস শব্দ বন্ধ করুন' : 'কীপ্রেস শব্দ চালু করুন'} aria-pressed={isSoundEnabled}>
          {isSoundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
        </button>
        <GlassButton
          id="theme-settings-btn"
          type="button"
          material="tinted"
          size="sm"
          tempo="quick"
          pull={false}
          icon={<Palette aria-hidden="true" />}
          className="workspace-settings-button"
          style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
          onClick={onOpenSettings}
          aria-label="সেটিংস"
        >
          <span className="hidden sm:inline">সেটিংস</span>
        </GlassButton>
        <PWAInstallButton theme={theme} />

        <GlassMenu tempo="default">
          <GlassMenuTrigger className="workspace-icon-button !h-10 !w-10 !px-0" aria-label="আরও কাজ" title="আরও কাজ">
            <MoreHorizontal aria-hidden="true" />
          </GlassMenuTrigger>
          <GlassMenuContent align="end" className="w-64" aria-label="আরও কাজ">
            <GlassMenuGroup>
              <GlassMenuLabel>কীবোর্ডের আকার</GlassMenuLabel>
              <GlassMenuRadioGroup value={keyboardScale} onValueChange={value => onKeyboardScaleChange(value as KeyboardScale)}>
                <GlassMenuRadioItem value="compact">ছোট</GlassMenuRadioItem>
                <GlassMenuRadioItem value="standard">মাঝারি</GlassMenuRadioItem>
                <GlassMenuRadioItem value="spacious">বড়</GlassMenuRadioItem>
              </GlassMenuRadioGroup>
            </GlassMenuGroup>
            {(onOpenJuktoborno || onOpenDictionary) && <GlassMenuSeparator />}
            {onOpenJuktoborno && <GlassMenuItem onSelect={onOpenJuktoborno}><BookOpen aria-hidden="true" />যুক্তবর্ণ সহায়ক</GlassMenuItem>}
            {onOpenDictionary && <GlassMenuItem onSelect={onOpenDictionary}><BookMarked aria-hidden="true" />ব্যক্তিগত অভিধান</GlassMenuItem>}
            <GlassMenuCheckboxItem value="sound" checked={isSoundEnabled} onCheckedChange={onSoundToggle}>
              {isSoundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
              কীপ্রেস শব্দ
            </GlassMenuCheckboxItem>
            <GlassMenuSeparator />
            <GlassMenuItem onSelect={onDockToggle}><Maximize2 aria-hidden="true" />{isDocked ? 'ভাসমান অবস্থান' : 'নিচে ডক করুন'}</GlassMenuItem>
            <GlassMenuItem onSelect={onMinimizeToggle}><Minimize2 aria-hidden="true" />{isMinimized ? 'কীবোর্ড দেখান' : 'কীবোর্ড লুকান'}</GlassMenuItem>
            {onToggleMiniWidget && <GlassMenuItem onSelect={onToggleMiniWidget}><Minimize2 aria-hidden="true" />{isMiniWidget ? 'পূর্ণ workspace' : 'ছোট workspace'}</GlassMenuItem>}
            {onOpenCardExport && <GlassMenuItem onSelect={onOpenCardExport}><ImageIcon aria-hidden="true" />টাইপোগ্রাফি কার্ড</GlassMenuItem>}
            <GlassMenuSub>
              <GlassMenuSubTrigger>উইন্ডোর প্রস্থ</GlassMenuSubTrigger>
              <GlassMenuSubContent>
                <GlassMenuRadioGroup value={windowWidth} onValueChange={value => onWindowWidthChange(value as WindowWidth)}>
                  <GlassMenuRadioItem value="compact">কমপ্যাক্ট</GlassMenuRadioItem>
                  <GlassMenuRadioItem value="standard">স্ট্যান্ডার্ড</GlassMenuRadioItem>
                  <GlassMenuRadioItem value="wide">প্রশস্ত</GlassMenuRadioItem>
                  <GlassMenuRadioItem value="full">পূর্ণ প্রস্থ</GlassMenuRadioItem>
                </GlassMenuRadioGroup>
              </GlassMenuSubContent>
            </GlassMenuSub>
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </header>
  );
};
