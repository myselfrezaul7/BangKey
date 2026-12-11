import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  X,
  Sparkles,
  Smile,
  Heart,
  Hand,
  Coins,
  Trees,
  Coffee,
  Package,
  Flag,
  Flame,
} from 'lucide-react';
import { EmojiItem, ThemeConfig } from '../types';
import { EMOJI_COLLECTION } from '../data/emojis';
import { searchEmojis } from '../utils/emojiMatch';

interface EmojiPickerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
  theme: ThemeConfig;
}

// English query stemmer / normalizer helper for common search terms
function getSearchVariants(rawQuery: string): string[] {
  const q = rawQuery.toLowerCase().trim();
  const variants = new Set<string>([q]);

  // Remove common plurals and suffixes (e.g. "cats" -> "cat", "smiles" -> "smile", "crying" -> "cry")
  if (q.endsWith('ing') && q.length > 5) {
    variants.add(q.slice(0, -3));
    // e.g. "smiling" -> "smile"
    variants.add(q.slice(0, -3) + 'e');
  }
  if (q.endsWith('ies') && q.length > 4) {
    variants.add(q.slice(0, -3) + 'y');
  }
  if (q.endsWith('es') && q.length > 4) {
    variants.add(q.slice(0, -2));
  }
  if (q.endsWith('s') && q.length > 3) {
    variants.add(q.slice(0, -1));
  }
  if (q.endsWith('ed') && q.length > 4) {
    variants.add(q.slice(0, -2));
  }

  // Common synonyms / expansions
  if (q === 'love' || q === 'loved' || q === 'loving') {
    variants.add('heart');
    variants.add('crush');
    variants.add('bhalobasha');
  } else if (q === 'like') {
    variants.add('thumbs up');
  } else if (q === 'dislike') {
    variants.add('thumbs down');
  } else if (q === 'sad') {
    variants.add('cry');
    variants.add('crying');
    variants.add('tears');
  } else if (q === 'happy' || q === 'happiness') {
    variants.add('smile');
    variants.add('grin');
    variants.add('joy');
  } else if (q === 'funny' || q === 'haha' || q === 'lmao' || q === 'rofl') {
    variants.add('laugh');
    variants.add('joy');
    variants.add('tears');
  } else if (q === 'food' || q === 'eat') {
    variants.add('hungry');
    variants.add('delicious');
    variants.add('yum');
  } else if (q === 'money' || q === 'cash') {
    variants.add('dollar');
    variants.add('taka');
    variants.add('rich');
  } else if (q === 'vehicle' || q === 'transport') {
    variants.add('car');
    variants.add('bus');
    variants.add('train');
  }

  return Array.from(variants);
}

export const EmojiPickerDrawer: React.FC<EmojiPickerDrawerProps> = ({
  isOpen,
  onClose,
  onSelectEmoji,
  theme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('latest');
  const [hoveredEmoji, setHoveredEmoji] = useState<EmojiItem | null>(null);
  const isGlass = theme.isGlass;

  const categories = [
    { id: 'latest', label: 'নতুন গুগল ইমোজি', icon: Flame, badge: 'NEW' },
    { id: 'all', label: 'সব ইমোজি', icon: Sparkles },
    { id: 'smileys', label: 'হাসি ও মুখ', icon: Smile },
    { id: 'gestures', label: 'ভঙ্গিমা ও হাত', icon: Hand },
    { id: 'hearts', label: 'হৃদয় ও ভালোবাসা', icon: Heart },
    { id: 'nature', label: 'প্রকৃতি ও প্রাণী', icon: Trees },
    { id: 'food', label: 'খাবার ও ফল', icon: Coffee },
    { id: 'objects', label: 'বস্তু ও প্রযুক্তি', icon: Package },
    { id: 'flags', label: 'পতাকা', icon: Flag },
    { id: 'bangla', label: 'বাংলা ও মুদ্রা', icon: Coins },
  ];

  const filteredEmojis = useMemo(() => {
    if (!searchQuery.trim()) {
      if (activeCategory === 'latest') {
        return EMOJI_COLLECTION.filter(e => e.isLatestGoogleEmoji);
      } else if (activeCategory !== 'all') {
        return EMOJI_COLLECTION.filter(e => e.category === activeCategory);
      }
      return EMOJI_COLLECTION;
    }

    // High performance English and Bengali full-text search with synonym matching
    return searchEmojis(searchQuery, 140);
  }, [activeCategory, searchQuery]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        id="emoji-picker-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none"
        onClick={onClose}
      >
        <motion.div
          id="emoji-picker-dialog"
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={{ type: 'spring', damping: 26, stiffness: 350 }}
          className="w-full max-w-lg max-h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden border"
        style={{
          backgroundColor: theme.windowBg,
          borderColor: theme.keyBorder,
          backdropFilter: theme.backdropBlur || 'blur(28px)',
          WebkitBackdropFilter: theme.backdropBlur || 'blur(28px)',
          boxShadow: isGlass
            ? '0 30px 80px rgba(0,0,0,0.6), inset 0 1px 1.5px rgba(255,255,255,0.3)'
            : undefined,
          color: theme.keyText,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-4 py-3 border-b select-none"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
          }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🫠</span>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-sm">গুগল ও ইউনিকোড ইমোজি</h3>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                  সর্বশেষ ভার্সন
                </span>
              </div>
              <p className="text-[11px] opacity-70" style={{ color: theme.keySubText }}>
                নতুন গুগল ইমোজি (Melting face, Pink heart, Phoenix, Lime, Finger heart ইত্যাদি)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg transition-colors hover:opacity-75 cursor-pointer"
            style={{ color: theme.keySubText }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-3 border-b" style={{ borderColor: theme.keyBorder }}>
          <div
            className="flex items-center gap-2 px-3 py-2 rounded-xl border"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.keyBorder,
            }}
          >
            <Search className="w-4 h-4 opacity-60" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ইমোজি খুঁজুন (যেমন: melting, pink heart, taka, phoenix, হাসি, ফুল)..."
              className="bg-transparent flex-1 text-xs outline-none font-bangla"
              style={{ color: theme.keyText }}
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs opacity-50 hover:opacity-100 cursor-pointer font-bangla"
              >
                মুছুন
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto no-scrollbar py-1">
            {categories.map(cat => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id && !searchQuery;
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setSearchQuery('');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bangla transition-all shrink-0 cursor-pointer ${
                    isActive ? 'font-semibold shadow-xs' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: isActive ? theme.accentColor : theme.cardBg,
                    color: isActive ? theme.accentText : theme.keyText,
                    border: `1px solid ${isActive ? theme.accentColor : theme.keyBorder}`,
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                  {cat.badge && (
                    <span
                      className={`text-[9px] px-1 py-0.1 rounded font-bold uppercase tracking-wider ${
                        isActive ? 'bg-black/20 text-white' : 'bg-amber-500/20 text-amber-500'
                      }`}
                    >
                      {cat.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Emojis Grid */}
        <div className="flex-1 p-3 overflow-y-auto max-h-[380px]">
          {filteredEmojis.length > 0 ? (
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {filteredEmojis.map((item, idx) => (
                <button
                  key={`${item.emoji}-${idx}`}
                  onClick={() => {
                    onSelectEmoji(item.emoji);
                    onClose();
                  }}
                  onMouseEnter={() => setHoveredEmoji(item)}
                  onMouseLeave={() => setHoveredEmoji(null)}
                  title={`${item.bnName} (${item.name})`}
                  className="relative group w-11 h-11 rounded-xl flex items-center justify-center text-2xl transition-all hover:scale-125 hover:shadow-lg cursor-pointer select-none active:scale-95"
                  style={{
                    backgroundColor: theme.cardBg,
                    border: isGlass ? '1px solid rgba(255,255,255,0.15)' : `1px solid ${theme.keyBorder}`,
                  }}
                >
                  <span>{item.emoji}</span>
                  {item.isLatestGoogleEmoji && (
                    <span
                      className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 shadow-xs ring-1 ring-white/50"
                      title="নতুন গুগল ইমোজি (Latest Google Emoji)"
                    />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-xs opacity-60 font-bangla">
              কোনো ইমোজি পাওয়া যায়নি। অন্য শব্দ দিয়ে সার্চ করে দেখুন।
            </div>
          )}
        </div>

        {/* Footer info bar showing selected/hovered emoji details */}
        <div
          className="px-4 py-2 border-t text-xs flex items-center justify-between font-bangla select-none min-h-[36px]"
          style={{
            backgroundColor: theme.headerBg,
            borderColor: theme.keyBorder,
            color: theme.keySubText,
          }}
        >
          {hoveredEmoji ? (
            <div className="flex items-center gap-2">
              <span className="text-xl">{hoveredEmoji.emoji}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {hoveredEmoji.bnName}
              </span>
              <span className="text-[11px] opacity-70 italic">({hoveredEmoji.name})</span>
              {hoveredEmoji.isLatestGoogleEmoji && (
                <span className="text-[9px] px-1.5 py-0.2 bg-amber-500/20 text-amber-500 rounded font-bold">
                  গুগল লেটেস্ট
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between w-full opacity-70 text-[11px]">
              <span>ক্লিক করে ইমোজি বা প্রতীক সরাসরি ডকুমেন্টে যোগ করুন</span>
              <span>মোট {EMOJI_COLLECTION.length}+ ইমোজি ও প্রতীক</span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  </AnimatePresence>
);
};
