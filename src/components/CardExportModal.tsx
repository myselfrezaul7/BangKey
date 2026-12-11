import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Download, Copy, Check, Printer, X, Sparkles, Image as ImageIcon, Mail, Stamp, Send } from 'lucide-react';
import { ThemeConfig } from '../types';
import { GlassWorkspaceDialog } from './GlassWorkspaceDialog';

interface CardExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  text: string;
  theme: ThemeConfig;
  onOpenChitiLikhun?: () => void;
}

const CARD_STYLES = [
  { id: 'glass-cyan', name: 'Liquid Cyan Glass', bg: 'linear-gradient(135deg, #0f172a, #0369a1, #0f172a)', border: 'rgba(56, 189, 248, 0.4)' },
  { id: 'aurora-violet', name: 'Aurora Velvet', bg: 'linear-gradient(135deg, #1e112a, #6b21a8, #3b0764)', border: 'rgba(192, 132, 252, 0.4)' },
  { id: 'emerald-herit', name: 'Emerald Heritage', bg: 'linear-gradient(135deg, #052e16, #047857, #064e3b)', border: 'rgba(52, 211, 153, 0.4)' },
  { id: 'obsidian-gold', name: 'Obsidian & Gold', bg: 'linear-gradient(135deg, #0a0a0a, #27272a, #18181b)', border: 'rgba(234, 179, 8, 0.4)' },
];

export const CardExportModal: React.FC<CardExportModalProps> = ({
  isOpen,
  onClose,
  text,
  theme,
  onOpenChitiLikhun,
}) => {
  const [authorName, setAuthorName] = useState('বাঙালী লেখক');
  const [activeCardStyle, setActiveCardStyle] = useState(CARD_STYLES[0]);
  const [copied, setCopied] = useState(false);
  const [isMorphingToChiti, setIsMorphingToChiti] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePrint = () => {
    if (onOpenChitiLikhun) {
      setIsMorphingToChiti(true);
      setTimeout(() => {
        setIsMorphingToChiti(false);
        onOpenChitiLikhun();
      }, 380);
    } else {
      window.print();
    }
  };

  const handleDownloadImage = () => {
    // Render card to high-DPI Retina canvas (2x / 3x pixel ratio)
    const pixelRatio = typeof window !== 'undefined' ? Math.max(2, window.devicePixelRatio || 2) : 2;
    const baseWidth = 1080;
    const baseHeight = 1080;

    const canvas = document.createElement('canvas');
    canvas.width = baseWidth * pixelRatio;
    canvas.height = baseHeight * pixelRatio;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(pixelRatio, pixelRatio);

    // Draw background gradient
    const grad = ctx.createLinearGradient(0, 0, baseWidth, baseHeight);
    if (activeCardStyle.id === 'glass-cyan') {
      grad.addColorStop(0, '#0a101d');
      grad.addColorStop(0.5, '#075985');
      grad.addColorStop(1, '#032030');
    } else if (activeCardStyle.id === 'aurora-violet') {
      grad.addColorStop(0, '#190d28');
      grad.addColorStop(0.5, '#581c87');
      grad.addColorStop(1, '#2e1065');
    } else if (activeCardStyle.id === 'emerald-herit') {
      grad.addColorStop(0, '#032412');
      grad.addColorStop(0.5, '#065f46');
      grad.addColorStop(1, '#022c1b');
    } else {
      grad.addColorStop(0, '#09090b');
      grad.addColorStop(0.5, '#18181b');
      grad.addColorStop(1, '#27272a');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    // Draw inner frosted glass card
    const margin = 80;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.strokeStyle = activeCardStyle.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(margin, margin, baseWidth - margin * 2, baseHeight - margin * 2, 40);
    ctx.fill();
    ctx.stroke();

    // Top watermark / app badge
    ctx.font = 'bold 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('BangKey • বাংলা ফনেটিক কীবোর্ড', margin + 60, margin + 80);

    // Text content with multi-paragraph support
    ctx.font = '500 42px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
    ctx.fillStyle = '#ffffff';

    const maxWidth = baseWidth - margin * 2 - 120;
    const rawText = (text || 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি।').trim();
    const paragraphs = rawText.split('\n');
    let y = margin + 180;
    const lineHeight = 64;
    const paragraphGap = 20;

    for (const para of paragraphs) {
      if (!para.trim()) {
        y += paragraphGap;
        continue;
      }
      const words = para.split(' ');
      let line = '';
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
          ctx.fillText(line.trim(), margin + 60, y);
          line = words[n] + ' ';
          y += lineHeight;
          if (y > baseHeight - margin - 140) break;
        } else {
          line = testLine;
        }
      }
      if (line.trim() && y <= baseHeight - margin - 140) {
        ctx.fillText(line.trim(), margin + 60, y);
        y += lineHeight + paragraphGap;
      }
      if (y > baseHeight - margin - 140) break;
    }

    // Author footer
    ctx.font = 'italic 32px "Hind Siliguri", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText(`— ${authorName}`, margin + 60, baseHeight - margin - 60);

    // Trigger high-res download
    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Bangla_Card_${Date.now()}.png`;
    a.click();
  };

  return (
    <GlassWorkspaceDialog open={isOpen} onClose={onClose} labelledBy="card-export-dialog-title" widthClass="!w-[min(36rem,calc(100vw-1rem))]">
      <div
        id="card-export-dialog"
        tabIndex={-1}
        className="workspace-dialog w-full max-w-xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border transition-all"
        style={{
          backgroundColor: theme.windowBg,
          borderColor: theme.keyBorder,
          backdropFilter: theme.backdropBlur || 'blur(28px)',
          color: theme.keyText,
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 border-b select-none"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-sky-400" />
            <div>
              <h3 id="card-export-dialog-title" className="font-semibold text-sm">বাংলা টাইপোগ্রাফি কার্ড এক্সপোর্টার</h3>
              <p className="text-[11px] opacity-70" style={{ color: theme.keySubText }}>
                আপনার লেখা বাংলা টেক্সট দিয়ে সুন্দর সোশ্যাল মিডিয়া কার্ড ও ছবি তৈরি করুন
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="কার্ড এক্সপোর্ট বন্ধ করুন"
            title="কার্ড এক্সপোর্ট বন্ধ করুন"
            className="p-1 rounded-lg transition-colors hover:opacity-75 cursor-pointer"
            style={{ color: theme.keySubText }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Customization Options Bar */}
        <div className="p-3 border-b flex flex-wrap items-center justify-between gap-3 text-xs" style={{ borderColor: theme.keyBorder }}>
          <div className="flex items-center gap-2">
            <span className="opacity-75">স্টাইল:</span>
            <div className="flex items-center gap-1.5">
              {CARD_STYLES.map(s => (
                <button
                  key={s.id}
                  onClick={() => setActiveCardStyle(s)}
                  className={`w-6 h-6 rounded-full border transition-transform ${
                    activeCardStyle.id === s.id ? 'scale-115 ring-2 ring-sky-400 ring-offset-1' : 'opacity-70'
                  }`}
                  style={{ background: s.bg, borderColor: s.border }}
                  title={s.name}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="opacity-75">লেখক / স্বাক্ষর:</span>
            <input
              type="text"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="আপনার নাম..."
              className="px-2.5 py-1 rounded-lg border text-xs outline-none font-bangla"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.keyBorder,
                color: theme.keyText,
              }}
            />
          </div>
        </div>

        {/* Live Card Preview Surface */}
        <div className="flex-1 p-5 overflow-y-auto flex items-center justify-center bg-black/40 relative">
          {/* Mesmerizing Morphing Transition Overlay */}
          <AnimatePresence>
            {isMorphingToChiti && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/70 backdrop-blur-sm pointer-events-none"
              >
                <motion.div
                  initial={{ rotate: -20, scale: 0.5, y: 30 }}
                  animate={{ rotate: [0, -10, 5, 0], scale: [0.8, 1.25, 1.1], y: [20, -10, 0] }}
                  transition={{ duration: 0.38, ease: 'easeOut' }}
                  className="w-24 h-20 rounded-xl bg-gradient-to-br from-amber-100 via-amber-200 to-amber-300 shadow-2xl border-2 border-amber-400 flex flex-col items-center justify-center relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-8 bg-amber-300/80 border-b border-amber-400 flex items-center justify-center">
                    <span className="w-6 h-6 rounded-full bg-red-600 border-2 border-white/60 shadow-md flex items-center justify-center text-[10px] text-white font-bold">
                      ✉️
                    </span>
                  </div>
                  <Mail className="w-8 h-8 text-amber-800 mt-5 drop-shadow-sm" />
                  <motion.div
                    animate={{ opacity: [0, 1, 0], scale: [0.6, 1.4, 1.8] }}
                    transition={{ repeat: Infinity, duration: 0.3 }}
                    className="absolute inset-0 bg-radial from-amber-400/50 to-transparent pointer-events-none"
                  />
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 font-bangla text-amber-300 font-semibold text-sm tracking-wide flex items-center gap-1.5 drop-shadow-md"
                >
                  <Sparkles className="w-4 h-4 animate-spin text-amber-400" />
                  চিঠির পাতায় উন্মোচিত হচ্ছে...
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          <div
            ref={cardRef}
            className={`w-full max-w-md aspect-square rounded-2xl p-6 flex flex-col justify-between shadow-2xl relative border overflow-hidden transition-all duration-300 ${
              isMorphingToChiti ? 'scale-90 rotate-x-12 opacity-40 blur-xs' : ''
            }`}
            style={{
              background: activeCardStyle.bg,
              borderColor: activeCardStyle.border,
            }}
          >
            {/* Specular highlights */}
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

            {/* Card Header */}
            <div className="flex items-center justify-between text-xs select-none z-10">
              <span className="flex items-center gap-1 font-semibold text-sky-300">
                <Sparkles className="w-3.5 h-3.5" />
                বাংলা কীবোর্ড • iOS 27 Glass
              </span>
              <span className="opacity-60 text-[10px] text-white">
                {new Date().toLocaleDateString('bn-BD')}
              </span>
            </div>

            {/* Card Body (Bengali Text) */}
            <div className="my-auto z-10 py-4">
              <p className="font-bangla text-xl sm:text-2xl text-white font-medium leading-relaxed drop-shadow-md selection:bg-sky-500/30">
                {text || 'আমার সোনার বাংলা, আমি তোমায় ভালোবাসি। চিরদিন তোমার আকাশ, তোমার বাতাস, আমার প্রাণে বাজায় বাঁশি।'}
              </p>
            </div>

            {/* Card Footer */}
            <div className="flex items-center justify-between border-t border-white/15 pt-3 text-xs text-white/80 select-none z-10">
              <span className="font-bangla italic text-sm text-sky-200">
                — {authorName || 'নামহীন'}
              </span>
              <span className="text-[10px] opacity-60">
                {text.length} বর্ণ
              </span>
            </div>
          </div>
        </div>

        {/* Actions Footer */}
        <div
          className="p-3 border-t flex items-center justify-between select-none"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          <button
            onClick={handlePrint}
            disabled={isMorphingToChiti}
            className="px-3.5 py-1.5 rounded-xl border text-xs flex items-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer font-bangla font-semibold shadow-xs"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: '#f59e0b',
              color: '#fef3c7',
            }}
          >
            <Mail className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>চিঠি লিখুন PDF</span>
            <span className="text-[10px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-normal">৮০-র দশক</span>
          </button>

          <button
            onClick={handleDownloadImage}
            disabled={isMorphingToChiti}
            className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all hover:scale-105 cursor-pointer shadow-md"
            style={{
              backgroundColor: theme.accentColor,
              color: theme.accentText,
            }}
          >
            <Download className="w-4 h-4" />
            <span>ছবি হিসেবে সংরক্ষণ (PNG)</span>
          </button>
        </div>
      </div>
    </GlassWorkspaceDialog>
  );
};
