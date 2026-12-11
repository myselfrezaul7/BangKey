import React, { useState } from 'react';
import {
  X,
  PictureInPicture2,
  Globe,
  Monitor,
  Download,
  Check,
  Sparkles,
  Keyboard,
  ArrowUpRight,
} from 'lucide-react';
import { ThemeConfig } from '../types';
import {
  DesktopShortcutChoice,
  downloadChromeExtensionZip,
  downloadWindowsAhkCompanion,
} from '../utils/desktopCompanions';

interface DesktopAnywhereModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
  isPipSupported: boolean;
  isMiniBarActive: boolean;
  onLaunchMiniBar: () => void;
}

type TabId = 'minibar' | 'extension' | 'windows';

export const DesktopAnywhereModal: React.FC<DesktopAnywhereModalProps> = ({
  isOpen,
  onClose,
  theme,
  isPipSupported,
  isMiniBarActive,
  onLaunchMiniBar,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('minibar');
  const [shortcut, setShortcut] = useState<DesktopShortcutChoice>('F12');
  const [downloadedExt, setDownloadedExt] = useState(false);
  const [downloadedWin, setDownloadedWin] = useState(false);

  if (!isOpen) return null;

  const shortcutLabel = shortcut === 'F12' ? 'F12' : 'Ctrl + Shift + Space';

  const handleDownloadExtension = () => {
    downloadChromeExtensionZip(shortcut);
    setDownloadedExt(true);
    setTimeout(() => setDownloadedExt(false), 3000);
  };

  const handleDownloadWindows = () => {
    downloadWindowsAhkCompanion(shortcut);
    setDownloadedWin(true);
    setTimeout(() => setDownloadedWin(false), 3000);
  };

  const tabs: { id: TabId; label: string; sub: string; icon: React.ReactNode }[] = [
    {
      id: 'minibar',
      label: 'ফ্লোটিং মিনি-বার',
      sub: 'ইনস্ট্যান্ট',
      icon: <PictureInPicture2 className="w-4 h-4" />,
    },
    {
      id: 'extension',
      label: 'Chrome এক্সটেনশন',
      sub: 'সব ওয়েবসাইটে',
      icon: <Globe className="w-4 h-4" />,
    },
    {
      id: 'windows',
      label: 'Windows অ্যাপ',
      sub: 'Word, WhatsApp',
      icon: <Monitor className="w-4 h-4" />,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="desktop-anywhere-modal"
        className="w-full max-w-2xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        style={{
          backgroundColor: theme.windowBg,
          borderColor: theme.keyBorder,
          color: theme.keyText,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3"
          style={{ backgroundColor: theme.headerBg, borderColor: theme.keyBorder }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
            >
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-bangla">
                ডেস্কটপের যেকোনো জায়গায় BangKey
              </h2>
              <p className="text-xs opacity-65 font-bangla">
                রিদমিক বা অভ্রর মতো <strong className="font-mono">F12</strong> চেপে সহজেই বাংলা লিখুন
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
            style={{ color: theme.keySubText }}
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Tab Switcher */}
        <div
          className="px-4 pt-3 pb-2 border-b grid grid-cols-3 gap-2"
          style={{ borderColor: theme.keyBorder, backgroundColor: theme.headerBg }}
        >
          {tabs.map(t => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className="p-2.5 rounded-2xl border text-left transition-colors cursor-pointer flex items-center gap-2.5"
                style={{
                  backgroundColor: active ? theme.suggestionActiveBg : theme.cardBg,
                  borderColor: active ? theme.accentColor : theme.keyBorder,
                  color: active ? theme.accentColor : theme.keyText,
                }}
              >
                <div className="shrink-0">{t.icon}</div>
                <div className="min-w-0">
                  <div className="text-xs font-bold font-bangla truncate">{t.label}</div>
                  <div className="text-[10px] opacity-65 font-bangla truncate">{t.sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 overflow-y-auto flex-1 flex flex-col gap-4">
          {/* TAB 1: ALWAYS-ON-TOP FLOATING MINI-BAR */}
          {activeTab === 'minibar' && (
            <div className="flex flex-col gap-4">
              <div
                className="rounded-2xl border p-4 flex flex-col gap-3"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold font-bangla flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" style={{ color: theme.accentColor }} />
                      <span>অলওয়েজ-অন-টপ ফ্লোটিং মিনি-বার (কোনো ইন্সটল লাগবে না)</span>
                    </h3>
                    <p className="text-xs opacity-75 font-bangla mt-1 leading-relaxed">
                      এক ক্লিকে BangKey একটি ছোট ভাসমান উইন্ডো হয়ে Word, WhatsApp বা যেকোনো অ্যাপের
                      ওপরে পিন হয়ে থাকবে। বাংলায় লিখে <strong className="font-mono">Enter</strong>{' '}
                      চাপলেই লেখা অটো-কপি হয়ে যাবে—তারপর শুধু <strong className="font-mono">Ctrl+V</strong>{' '}
                      দিয়ে পেস্ট করুন!
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs font-bangla">
                  <div
                    className="p-3 rounded-xl border"
                    style={{ backgroundColor: theme.windowBg, borderColor: theme.keyBorder }}
                  >
                    <div className="font-mono text-[11px] font-bold mb-1" style={{ color: theme.accentColor }}>
                      ১. F12 চাপুন
                    </div>
                    <div className="opacity-75">মুহূর্তেই বাংলা ⇄ English বদলান</div>
                  </div>
                  <div
                    className="p-3 rounded-xl border"
                    style={{ backgroundColor: theme.windowBg, borderColor: theme.keyBorder }}
                  >
                    <div className="font-mono text-[11px] font-bold mb-1" style={{ color: theme.accentColor }}>
                      ২. Enter চাপুন
                    </div>
                    <div className="opacity-75">বাক্যটি স্বয়ংক্রিয়ভাবে কপি হবে</div>
                  </div>
                  <div
                    className="p-3 rounded-xl border"
                    style={{ backgroundColor: theme.windowBg, borderColor: theme.keyBorder }}
                  >
                    <div className="font-mono text-[11px] font-bold mb-1" style={{ color: theme.accentColor }}>
                      ৩. Ctrl + V
                    </div>
                    <div className="opacity-75">Word বা WhatsApp-এ পেস্ট করুন</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onLaunchMiniBar();
                    onClose();
                  }}
                  className="mt-1 w-full h-11 rounded-2xl text-sm font-bold font-bangla flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98] shadow-md"
                  style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
                >
                  <PictureInPicture2 className="w-4 h-4" />
                  <span>
                    {isMiniBarActive
                      ? 'ফ্লোটিং মিনি-বার চালু আছে'
                      : isPipSupported
                      ? 'অলওয়েজ-অন-টপ মিনি-বার খুলুন'
                      : 'কমপ্যাক্ট ফ্লোটিং মিনি-বার খুলুন'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: OFFLINE CHROME / EDGE EXTENSION */}
          {activeTab === 'extension' && (
            <div className="flex flex-col gap-4">
              <div
                className="rounded-2xl border p-4 flex flex-col gap-3"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
              >
                <div>
                  <h3 className="text-sm font-bold font-bangla">
                    Chrome / Edge এক্সটেনশন — সব ওয়েবসাইটে সরাসরি টাইপ করুন
                  </h3>
                  <p className="text-xs opacity-75 font-bangla mt-1 leading-relaxed">
                    Facebook, WhatsApp Web, Messenger, Gmail, Google Docs বা যেকোনো ওয়েবসাইটের
                    টেক্সট বক্সে গিয়ে <strong className="font-mono">{shortcutLabel}</strong> চাপলেই
                    BangKey বাংলা চালু হবে—সাথে লাইভ শব্দ সাজেশন বার! (১০০% অফলাইন, কোনো সার্ভার লাগে না)
                  </p>
                </div>

                {/* Shortcut Picker */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold font-bangla">ভাষা পরিবর্তনের শর্টকাট:</span>
                  <div className="flex items-center gap-1.5">
                    {(['F12', 'CtrlShiftSpace'] as DesktopShortcutChoice[]).map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setShortcut(opt)}
                        className="px-3 h-8 rounded-xl text-xs font-mono font-semibold cursor-pointer border"
                        style={{
                          backgroundColor:
                            shortcut === opt ? theme.accentColor : theme.windowBg,
                          color: shortcut === opt ? theme.accentText : theme.keyText,
                          borderColor:
                            shortcut === opt ? theme.accentColor : theme.keyBorder,
                        }}
                      >
                        {opt === 'F12' ? 'F12 (Avro)' : 'Ctrl+Shift+Space'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadExtension}
                  className="w-full h-11 rounded-2xl text-sm font-bold font-bangla flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98] shadow-md"
                  style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
                >
                  {downloadedExt ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ডাউনলোড হয়েছে! নিচের ৩ ধাপে যুক্ত করুন</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>BangKey Chrome এক্সটেনশন ডাউনলোড (.zip)</span>
                    </>
                  )}
                </button>
              </div>

              {/* 3-Step Setup */}
              <div
                className="rounded-2xl border p-4 flex flex-col gap-2.5 text-xs font-bangla"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
              >
                <div className="font-bold text-sm">৩০ সেকেন্ডে সেটআপ (মাত্র একবার):</div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>1.</span>
                  <span>ডাউনলোড করা <strong>.zip</strong> ফাইলটি আপনার পিসিতে Extract / Unzip করুন।</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>2.</span>
                  <span>
                    Chrome বা Edge-এ <code className="px-1.5 py-0.5 rounded bg-black/25 font-mono">chrome://extensions</code> লিখুন এবং ওপরের ডানে <strong>Developer mode</strong> চালু করুন।
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>3.</span>
                  <span>
                    <strong>Load unpacked</strong> ক্লিক করে Unzip করা ফোল্ডারটি সিলেক্ট করুন। ব্যস! যেকোনো ওয়েবসাইটে <strong>{shortcutLabel}</strong> চেপে বাংলা লিখুন।
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: 100% OFFLINE WINDOWS COMPANION (AUTOHOTKEY V2) */}
          {activeTab === 'windows' && (
            <div className="flex flex-col gap-4">
              <div
                className="rounded-2xl border p-4 flex flex-col gap-3"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
              >
                <div>
                  <h3 className="text-sm font-bold font-bangla">
                    ১০০% অফলাইন Windows কম্প্যানিয়ন — Word, WhatsApp, Notepad সব অ্যাপে
                  </h3>
                  <p className="text-xs opacity-75 font-bangla mt-1 leading-relaxed">
                    অভ্র বা রিদমিকের মতো Windows-এর যেকোনো সফটওয়্যারে গিয়ে{' '}
                    <strong className="font-mono">{shortcutLabel}</strong> চাপলেই বাংলা ফনেটিক চালু
                    হবে। এটি সম্পূর্ণ অফলাইন AutoHotkey v2 স্ক্রিপ্ট—ব্রাউজার বন্ধ থাকলেও কাজ করবে!
                  </p>
                </div>

                {/* Shortcut Picker */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-semibold font-bangla">গ্লোবাল হট-কী:</span>
                  <div className="flex items-center gap-1.5">
                    {(['F12', 'CtrlShiftSpace'] as DesktopShortcutChoice[]).map(opt => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setShortcut(opt)}
                        className="px-3 h-8 rounded-xl text-xs font-mono font-semibold cursor-pointer border"
                        style={{
                          backgroundColor:
                            shortcut === opt ? theme.accentColor : theme.windowBg,
                          color: shortcut === opt ? theme.accentText : theme.keyText,
                          borderColor:
                            shortcut === opt ? theme.accentColor : theme.keyBorder,
                        }}
                      >
                        {opt === 'F12' ? 'F12 (Avro)' : 'Ctrl+Shift+Space'}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadWindows}
                  className="w-full h-11 rounded-2xl text-sm font-bold font-bangla flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98] shadow-md"
                  style={{ backgroundColor: theme.accentColor, color: theme.accentText }}
                >
                  {downloadedWin ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>ডাউনলোড হয়েছে! ডাবল-ক্লিক করে চালু করুন</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>BangKey-Windows-{shortcut}.ahk ডাউনলোড</span>
                    </>
                  )}
                </button>
              </div>

              {/* 3-Step Setup */}
              <div
                className="rounded-2xl border p-4 flex flex-col gap-2.5 text-xs font-bangla"
                style={{ backgroundColor: theme.cardBg, borderColor: theme.keyBorder }}
              >
                <div className="font-bold text-sm">এককালীন সেটআপ:</div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>1.</span>
                  <span>
                    ফ্রি ওপেন-সোর্স{' '}
                    <a
                      href="https://www.autohotkey.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline inline-flex items-center gap-0.5 font-semibold"
                      style={{ color: theme.accentColor }}
                    >
                      AutoHotkey v2
                      <ArrowUpRight className="w-3 h-3" />
                    </a>{' '}
                    ইন্সটল করুন (মাত্র ২ মেগাবাইট)।
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>2.</span>
                  <span>
                    ডাউনলোড করা <strong>BangKey-Windows-{shortcut}.ahk</strong> ফাইলে ডাবল-ক্লিক
                    করুন (টাস্কবার ট্রে-তে চালু হয়ে যাবে)।
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-mono font-bold" style={{ color: theme.accentColor }}>3.</span>
                  <span>
                    এখন MS Word, WhatsApp Desktop, Excel বা Notepad-এ গিয়ে{' '}
                    <strong>{shortcutLabel}</strong> চেপে সরাসরি বাংলা লিখুন!
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
