import React, { useState } from 'react';
import { Download, Check, Laptop, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ThemeConfig } from '../types';
import { GlassWorkspaceDialog } from './GlassWorkspaceDialog';
import { GlassAccordion, GlassAccordionContent, GlassAccordionItem, GlassAccordionTrigger } from './liquid-glass/glass-accordion';

interface PWAInstallButtonProps {
  theme: ThemeConfig;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ theme, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  // If already installed in standalone window mode, show a subtle active indicator
  if (isInstalled || justInstalled) {
    return (
      <div
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border select-none opacity-80"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.keyBorder,
          color: theme.keyText,
        }}
        title="অ্যাপটি সফলভাবে আপনার ল্যাপটপে ইন্সটল করা আছে"
      >
        <Check className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[11px] font-medium hidden sm:inline">ইন্সটল করা</span>
      </div>
    );
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setJustInstalled(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        id="pwa-install-btn"
        onClick={handleInstallClick}
        aria-label="অ্যাপ ইন্সটল করুন"
        title="ল্যাপটপে অ্যাপ হিসেবে ইন্সটল করুন (PWA)"
        className={`flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-all duration-150 cursor-pointer hover:scale-[1.02] active:scale-[0.98] ${
          compact ? 'px-2 py-1' : 'px-2.5 py-1 sm:px-3 sm:py-1.5'
        }`}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.keyBorder,
          color: theme.keyText,
        }}
      >
        <Download className="w-3.5 h-3.5 text-sky-400 shrink-0" />
        <span className="text-[11px] font-medium">ইন্সটল</span>
      </button>

      {/* Manual / Guided Install Modal if direct prompt not yet triggered by browser */}
      <GlassWorkspaceDialog open={showGuide} onClose={() => setShowGuide(false)} labelledBy="pwa-install-guide-title" widthClass="!w-[min(28rem,calc(100vw-1rem))">
          <div
            tabIndex={-1}
            className="workspace-dialog w-full max-w-md p-5"
            style={{
              backgroundColor: theme.windowBg,
              borderColor: theme.keyBorder,
              color: theme.keyText,
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: theme.keyBorder }}>
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="pwa-install-guide-title" className="font-semibold text-sm">ল্যাপটপে ইন্সটল করার নিয়ম</h3>
                  <p className="text-[11px] opacity-70">Google Chrome / Microsoft Edge / Brave</p>
                </div>
              </div>
              <button
                id="pwa-install-guide-close"
                data-dialog-autofocus
                onClick={() => setShowGuide(false)}
                aria-label="ইন্সটল নির্দেশিকা বন্ধ করুন"
                className="p-1.5 rounded-lg opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <GlassAccordion variant="tiles" defaultValue={['address']} className="text-[13px]">
                <GlassAccordionItem value="address" className="border-white/10">
                  <GlassAccordionTrigger>ব্রাউজার এড্রেস বার থেকে</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    URL বারের ডান প্রান্তে থাকা <strong>ইন্সটল আইকন</strong> (মনিটর বা প্লাস চিহ্ন) ক্লিক করে <strong>Install</strong> চাপুন।
                  </GlassAccordionContent>
                </GlassAccordionItem>
                <GlassAccordionItem value="browser-menu" className="border-white/10">
                  <GlassAccordionTrigger>ব্রাউজার মেন্যু থেকে</GlassAccordionTrigger>
                  <GlassAccordionContent>
                    ওপরের ডানদিকের ৩-ডট মেন্যুতে গিয়ে <strong>Save and Share</strong> খুলুন, তারপর <strong>Install page as app</strong> বা <strong>Install Bangla Keyboard</strong> বেছে নিন।
                  </GlassAccordionContent>
                </GlassAccordionItem>
                {isIOS && (
                  <GlassAccordionItem value="ios" className="border-white/10">
                    <GlassAccordionTrigger><span className="flex items-center gap-2"><Smartphone className="size-4" />iPhone বা iPad</span></GlassAccordionTrigger>
                    <GlassAccordionContent>
                      Safari-তে <strong>Share</strong> বাটনে ট্যাপ করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
                    </GlassAccordionContent>
                  </GlassAccordionItem>
                )}
              </GlassAccordion>

            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all hover:opacity-90"
                style={{
                  backgroundColor: theme.accentColor,
                  color: theme.accentText,
                }}
              >
                বুঝতে পেরেছি
              </button>
            </div>
          </div>
      </GlassWorkspaceDialog>
    </>
  );
};
