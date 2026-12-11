import React, { useState } from 'react';
import { X, ClipboardList, Pin, Trash2, Copy, Check, Plus } from 'lucide-react';
import { ClipboardHistoryItem, ThemeConfig } from '../types';

interface ClipboardDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: ClipboardHistoryItem[];
  onInsertItem: (text: string) => void;
  onAddItem: (text: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onClearUnpinned: () => void;
  theme: ThemeConfig;
}

export const ClipboardDrawer: React.FC<ClipboardDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onInsertItem,
  onAddItem,
  onTogglePin,
  onDeleteItem,
  onClearUnpinned,
  theme,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pasteError, setPasteError] = useState<string | null>(null);

  if (!isOpen) return null;

  const sortedItems = [...items].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.timestamp - a.timestamp;
  });

  const handleImportFromSystemClipboard = async () => {
    setPasteError(null);
    try {
      const clipText = await navigator.clipboard.readText();
      if (clipText && clipText.trim()) {
        onAddItem(clipText.trim());
      } else {
        setPasteError('সিস্টেম ক্লিপবোর্ডে কোনো টেক্সট পাওয়া যায়নি।');
      }
    } catch {
      setPasteError('ব্রাউজার থেকে ক্লিপবোর্ড পড়ার অনুমতি মেলেনি।');
    }
  };

  const handleCopyItem = async (item: ClipboardHistoryItem) => {
    try {
      await navigator.clipboard.writeText(item.text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
        style={{
          backgroundColor: theme.windowBg,
          borderColor: theme.keyBorder,
          color: theme.keyText,
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between"
          style={{ backgroundColor: theme.headerBg, borderColor: theme.keyBorder }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${theme.accentColor}20`, color: theme.accentColor }}
            >
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold font-bangla">ক্লিপবোর্ড ম্যানেজার</h2>
              <p className="text-xs opacity-65 font-bangla">
                কপি করা লেখা পিন করুন ও এক ট্যাপে কার্সরে বসান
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

        {/* Action Strip */}
        <div
          className="px-4 py-2.5 border-b flex items-center justify-between gap-2"
          style={{ borderColor: theme.keyBorder, backgroundColor: theme.cardBg }}
        >
          <button
            type="button"
            onClick={handleImportFromSystemClipboard}
            className="px-3 h-9 rounded-xl text-xs font-semibold font-bangla flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            style={{
              backgroundColor: theme.accentColor,
              color: theme.accentText,
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>ক্লিপবোর্ড থেকে আনুন</span>
          </button>

          {items.some(i => !i.pinned) && (
            <button
              type="button"
              onClick={onClearUnpinned}
              className="px-3 h-9 rounded-xl text-xs font-bangla opacity-75 hover:opacity-100 hover:bg-rose-500/10 hover:text-rose-400 transition-colors cursor-pointer"
            >
              আনপিনড মুছুন
            </button>
          )}
        </div>

        {pasteError && (
          <div className="px-4 py-2 text-xs font-bangla text-amber-400 bg-amber-500/10 border-b border-amber-500/20">
            {pasteError}
          </div>
        )}

        {/* List */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2.5">
          {sortedItems.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-2 opacity-60">
              <ClipboardList className="w-9 h-9 opacity-50" />
              <p className="text-sm font-bangla font-medium">কোনো ক্লিপ সংরক্ষিত নেই</p>
              <p className="text-xs font-bangla max-w-xs">
                এডিটর থেকে কোনো লেখা কপি করলে স্বয়ংক্রিয়ভাবে এখানে জমা হবে।
              </p>
            </div>
          ) : (
            sortedItems.map(item => (
              <div
                key={item.id}
                className="rounded-2xl border p-3 flex items-start justify-between gap-3 transition-colors hover:brightness-105"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: item.pinned ? `${theme.accentColor}66` : theme.keyBorder,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onInsertItem(item.text);
                    onClose();
                  }}
                  className="flex-1 text-left cursor-pointer min-w-0"
                  title="এডিটরে বসান"
                >
                  <p className="text-sm font-bangla leading-relaxed line-clamp-3 break-words">
                    {item.text}
                  </p>
                  <span className="text-[10.5px] opacity-50 mt-1 inline-block font-bangla">
                    ট্যাপ করে কার্সরে বসান
                  </span>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePin(item.id)}
                    title={item.pinned ? 'আনপিন করুন' : 'পিন করুন'}
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                    style={{
                      color: item.pinned ? theme.accentColor : theme.keySubText,
                    }}
                  >
                    <Pin className={`w-3.5 h-3.5 ${item.pinned ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyItem(item)}
                    title="কপি করুন"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors cursor-pointer"
                    style={{ color: theme.keySubText }}
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    title="মুছুন"
                    className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-rose-500/15 hover:text-rose-400 transition-colors cursor-pointer"
                    style={{ color: theme.keySubText }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
