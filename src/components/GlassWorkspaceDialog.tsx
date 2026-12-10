import type { ReactNode } from 'react';
import { GlassDialog, GlassDialogContent } from './liquid-glass/glass-dialog';

interface GlassWorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  widthClass: string;
  children: ReactNode;
}

/** Keeps the existing themed dialog body while delegating opening, focus, Escape and dismissal to the Glass dialog. */
export function GlassWorkspaceDialog({ open, onClose, labelledBy, describedBy, widthClass, children }: GlassWorkspaceDialogProps) {
  return (
    <GlassDialog open={open} onOpenChange={next => { if (!next) onClose(); }}>
      <GlassDialogContent
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        initialFocus="[data-dialog-autofocus]"
        tint={0}
        blur={0}
        className={`!gap-0 !rounded-none !border-0 !bg-transparent !p-0 !shadow-none !overflow-visible ${widthClass}`}
        style={{ backgroundColor: 'transparent' }}
      >
        {children}
      </GlassDialogContent>
    </GlassDialog>
  );
}
