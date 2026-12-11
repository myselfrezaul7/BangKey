import React from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ThemeConfig } from '../types';

interface PWAInstallButtonProps {
  theme: ThemeConfig;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  theme,
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();

  if (variant === 'compact') {
    if (!isInstallable || isInstalled) return null;

    return (
      <button
        id="pwa-install-btn"
        type="button"
        onClick={install}
        title="BangKey অ্যাপ হিসেবে ইন্সটল করুন"
        className="h-9 px-3 rounded-xl flex items-center gap-1.5 text-xs font-bangla font-semibold cursor-pointer transition-transform active:scale-95"
        style={{
          backgroundColor: theme.accentColor,
          color: theme.accentText,
        }}
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">ইন্সটল</span>
      </button>
    );
  }

  return (
    <div
      className="p-4 rounded-2xl border flex items-center justify-between gap-3"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.keyBorder,
      }}
    >
      <div className="min-w-0">
        <div className="text-sm font-semibold font-bangla flex items-center gap-1.5">
          {isInstalled && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{isInstalled ? 'BangKey অ্যাপ ইন্সটল করা আছে' : 'অ্যাপ হিসেবে ইন্সটল করুন (PWA)'}</span>
        </div>
        <p className="text-xs opacity-65 font-bangla mt-0.5">
          {isInstalled
            ? 'স্ট্যান্ডঅ্যালোন অ্যাপ মোডে চালু আছে।'
            : isInstallable
            ? 'হোম স্ক্রিন বা ডেস্কটপ থেকে দ্রুত চালু করুন।'
            : 'ব্রাউজারের অ্যাড্রেস বার থেকে "Install App" নির্বাচন করে ইন্সটল করতে পারবেন।'}
        </p>
      </div>

      {isInstallable && !isInstalled && (
        <button
          type="button"
          onClick={install}
          className="px-3.5 h-9 rounded-xl text-xs font-semibold font-bangla flex items-center gap-1.5 cursor-pointer shrink-0 transition-transform active:scale-95"
          style={{
            backgroundColor: theme.accentColor,
            color: theme.accentText,
          }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>ইন্সটল</span>
        </button>
      )}
    </div>
  );
};
