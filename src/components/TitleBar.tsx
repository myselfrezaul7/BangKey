import React, { useState, useRef, useEffect } from 'react';
import {
  Settings,
  Volume2,
  VolumeX,
  Share2,
  ChevronDown,
  Image as ImageIcon,
  Mail,
  FileText,
  Keyboard,
  PictureInPicture2,
  MonitorSmartphone,
} from 'lucide-react';
import { KeyboardMode, ThemeConfig } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleBarProps {
  theme: ThemeConfig;
  mode: KeyboardMode;
  onModeChange: (mode: KeyboardMode) => void;
  isSoundEnabled: boolean;
  onSoundToggle: () => void;
  onOpenSettings: () => void;
  onOpenCardExport: () => void;
  onOpenChitiLikhun: () => void;
  onDownloadText: () => void;
  onLaunchMiniBar: () => void;
  onOpenDesktopAnywhere: () => void;
  isMiniBarActive: boolean;
  hasText: boolean;
}

export const TitleBar: React.FC<TitleBarProps> = ({
  theme,
  mode,
  onModeChange,
  isSoundEnabled,
  onSoundToggle,
  onOpenSettings,
  onOpenCardExport,
  onOpenChitiLikhun,
  onDownloadText,
  onLaunchMiniBar,
  onOpenDesktopAnywhere,
  isMiniBarActive,
  hasText,
}) => {
  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setIsExportOpen(false);
      }
    };
    if (isExportOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isExportOpen]);

  return (
    <header
      id="windows-title-bar"
      className="flex items-center justify-between px-3 sm:px-4 h-13 sm:h-14 border-b select-none gap-2 relative z-30"
      style={{
        backgroundColor: theme.headerBg,
        borderColor: theme.keyBorder,
        color: theme.keyText,
        backdropFilter: theme.backdropBlur || 'none',
        WebkitBackdropFilter: theme.backdropBlur || 'none',
      }}
    >
      {/* Zone 1 (Left): Brand Wordmark */}
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center shadow-xs"
          style={{
            backgroundColor: theme.accentColor,
            color: theme.accentText,
          }}
        >
          <Keyboard className="w-4 h-4" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-bold text-sm tracking-tight">BangKey</span>
          <span
            className="text-[10px] font-bangla opacity-65 hidden sm:inline"
            style={{ color: theme.keySubText }}
          >
            {mode === 'phonetic' ? 'বাংলা ফনেটিক স্টুডিও' : 'English Mode'}
          </span>
        </div>
      </div>

      {/* Zone 2 (Center): Always-visible language switcher */}
      <div
        className="flex items-center p-0.5 rounded-xl border gap-0.5"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.keyBorder,
        }}
        role="group"
        aria-label="টাইপিং ভাষা"
      >
        <button
          id="mode-phonetic-btn"
          type="button"
          aria-label="বাংলা ফনেটিক"
          aria-pressed={mode === 'phonetic'}
          title="বাংলা ফনেটিক টাইপিং"
          onClick={() => onModeChange('phonetic')}
          className="px-2.5 sm:px-3.5 h-8 rounded-[10px] text-xs font-bangla font-semibold transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            backgroundColor: mode === 'phonetic' ? theme.accentColor : 'transparent',
            color: mode === 'phonetic' ? theme.accentText : theme.keySubText,
          }}
        >
          বাংলা
        </button>
        <button
          id="mode-english-btn"
          type="button"
          aria-label="English typing"
          aria-pressed={mode === 'english'}
          title="English typing (ABC)"
          onClick={() => onModeChange('english')}
          className="px-2.5 sm:px-3.5 h-8 rounded-[10px] text-xs font-sans font-semibold transition-colors cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            backgroundColor: mode === 'english' ? theme.accentColor : 'transparent',
            color: mode === 'english' ? theme.accentText : theme.keySubText,
          }}
        >
          EN
        </button>
        <span
          className="hidden md:inline-flex items-center px-1.5 text-[10px] font-mono opacity-55 select-none"
          style={{ color: theme.keySubText }}
          aria-hidden="true"
        >
          F12
        </span>
      </div>

      {/* Zone 3 (Right): Desktop Anywhere, Pop-out Mini-Bar, Export Menu, Sound & Settings */}
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Desktop Anywhere Hub (Extension + Windows F12 Companion + Mini-Bar) */}
        <button
          id="desktop-anywhere-btn"
          type="button"
          onClick={onOpenDesktopAnywhere}
          title="যেকোনো ওয়েবসাইট ও Windows অ্যাপে BangKey ব্যবহার করুন (F12)"
          className="h-9 px-2.5 rounded-xl flex items-center gap-1.5 text-xs font-bangla font-medium transition-colors cursor-pointer border hover:brightness-110"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.keyBorder,
            color: theme.keyText,
          }}
        >
          <MonitorSmartphone className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
          <span className="hidden lg:inline">যেকোনো অ্যাপে</span>
        </button>

        {/* 1-Click Always-On-Top Floating Mini-Bar Pop-out */}
        <button
          id="floating-minibar-btn"
          type="button"
          onClick={onLaunchMiniBar}
          title="ফ্লোটিং মিনি-বার খুলুন (Word/WhatsApp-এর ওপরে ভাসমান থাকবে)"
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer border hover:brightness-110"
          style={{
            backgroundColor: isMiniBarActive ? theme.accentColor : theme.cardBg,
            borderColor: isMiniBarActive ? theme.accentColor : theme.keyBorder,
            color: isMiniBarActive ? theme.accentText : theme.keyText,
          }}
        >
          <PictureInPicture2 className="w-4 h-4" />
        </button>

        {/* Consolidated Export Menu (Card Export + 80s Chiti PDF + Download TXT) */}
        <div ref={exportMenuRef} className="relative">
          <button
            id="export-menu-btn"
            type="button"
            onClick={() => setIsExportOpen(prev => !prev)}
            className="h-9 px-2.5 sm:px-3 rounded-xl flex items-center gap-1.5 text-xs font-bangla font-medium transition-colors cursor-pointer border hover:brightness-110"
            style={{
              backgroundColor: isExportOpen ? theme.suggestionActiveBg : theme.cardBg,
              borderColor: isExportOpen ? `${theme.accentColor}66` : theme.keyBorder,
              color: theme.keyText,
            }}
          >
            <Share2 className="w-3.5 h-3.5" style={{ color: theme.accentColor }} />
            <span className="hidden sm:inline">এক্সপোর্ট</span>
            <ChevronDown
              className={`w-3 h-3 opacity-60 transition-transform ${
                isExportOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {isExportOpen && (
            <div
              className="absolute right-0 mt-2 w-60 rounded-2xl border shadow-2xl p-1.5 z-50 backdrop-blur-xl"
              style={{
                backgroundColor: theme.windowBg,
                borderColor: theme.keyBorder,
                color: theme.keyText,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setIsExportOpen(false);
                  onOpenCardExport();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
                >
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold font-bangla">টাইপোগ্রাফি কার্ড (PNG)</div>
                  <div className="text-[10.5px] opacity-60 font-bangla truncate">
                    সোশ্যাল মিডিয়া পোস্টার তৈরি
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsExportOpen(false);
                  onOpenChitiLikhun();
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-amber-500/15 text-amber-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold font-bangla">আশির দশকের চিঠি (PDF)</div>
                  <div className="text-[10.5px] opacity-60 font-bangla truncate">
                    নস্টালজিক বাংলা চিঠি ও খাম
                  </div>
                </div>
              </button>

              <div className="my-1 border-t" style={{ borderColor: theme.keyBorder }} />

              <button
                type="button"
                disabled={!hasText}
                onClick={() => {
                  setIsExportOpen(false);
                  onDownloadText();
                }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: theme.cardBg, color: theme.keySubText }}
                >
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold font-bangla">টেক্সট ফাইল (.txt)</div>
                  <div className="text-[10.5px] opacity-60 font-bangla">ডিভাইসে সংরক্ষণ করুন</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Clean Native PWA Install */}
        <PWAInstallButton theme={theme} variant="compact" />

        {/* Sound Toggle */}
        <button
          id="sound-toggle-btn"
          type="button"
          onClick={onSoundToggle}
          title={isSoundEnabled ? 'কীবোর্ড সাউন্ড বন্ধ করুন' : 'কীবোর্ড সাউন্ড চালু করুন'}
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer"
          style={{ color: isSoundEnabled ? theme.keyText : theme.keySubText }}
        >
          {isSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 opacity-50" />}
        </button>

        {/* Settings */}
        <button
          id="settings-toggle-btn"
          type="button"
          onClick={onOpenSettings}
          title="সেটিংস, থিম ও ভয়েস রাম্বল"
          className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors hover:bg-white/10 cursor-pointer"
          style={{ color: theme.keyText }}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
