import React, { useEffect, useRef } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { triggerHaptic, useMobileViewport } from '../../utils/mobileUtils';
import { Portal } from './Portal';

export const PhoneNotification: React.FC = () => {
  const phoneMessage = useGameStore((s) => s.phoneMessage);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const isPhoneOpen = useGameStore((s) => s.isPhoneOpen);
  const hapticsEnabled = useGameStore((s) => s.settings.hapticsEnabled ?? true);
  const dismissPhoneMessage = useGameStore((s) => s.dismissPhoneMessage);
  const openPhone = useGameStore((s) => s.openPhone);
  const { isMobile, isCompactLandscape } = useMobileViewport();
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!phoneMessage) return;
    triggerHaptic([12, 35, 12], hapticsEnabled);
    const t = window.setTimeout(() => {
      dismissPhoneMessage();
    }, 9000);
    return () => window.clearTimeout(t);
  }, [phoneMessage, dismissPhoneMessage, hapticsEnabled]);

  if (!phoneMessage || activeDialogue || isPhoneOpen) return null;

  const compact = isMobile || isCompactLandscape;
  const senderLow = phoneMessage.sender.toLowerCase();
  const guessThread = senderLow.includes('kira')
    ? 'kira'
    : senderLow.includes('nadia')
      ? 'nadia'
      : senderLow.includes('hendra')
        ? 'hendra'
        : senderLow.includes('bagas')
          ? 'bagas'
          : senderLow.includes('bima')
            ? 'bima'
            : undefined;

  return (
    <Portal>
      <div
        className={
          compact
            ? 'fixed top-2.5 left-1/2 z-[9994] w-[min(88vw,360px)] -translate-x-1/2 animate-fadeIn'
            : 'fixed right-5 top-24 z-[9994] w-80 animate-fadeIn'
        }
      >
        <div
          onTouchStart={(e) => {
            const t = e.touches[0];
            if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStartRef.current;
            touchStartRef.current = null;
            const t = e.changedTouches[0];
            if (!start || !t) return;
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            if (dy < -24 || Math.abs(dx) > 48) {
              e.stopPropagation();
              dismissPhoneMessage();
            }
          }}
          onClick={() => {
            dismissPhoneMessage();
            openPhone('chat', guessThread);
          }}
          className={`cursor-pointer rounded-2xl border border-warm-200/30 bg-dusk-900/94 text-warm-50 shadow-2xl backdrop-blur-xl transition hover:border-warm-300/65 ${
            compact ? 'px-3.5 py-2.5' : 'p-4'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-warm-400/20 text-warm-300">
                <MessageCircle className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-warm-100">{phoneMessage.sender}</p>
                <p className="text-[10px] text-warm-200/55">Pesan Masuk · {phoneMessage.timeLabel}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismissPhoneMessage();
              }}
              className="rounded-md p-1 text-warm-200/55 hover:bg-warm-100/10 hover:text-warm-50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className={`leading-snug text-warm-100/90 ${compact ? 'mt-1.5 line-clamp-2 text-[11px]' : 'mt-2.5 text-xs leading-relaxed'}`}>
            "{phoneMessage.preview}"
          </p>
          <p className="mt-1.5 text-[10px] text-warm-300/80">
            {isMobile ? 'Ketuk untuk balas · Usap ke atas untuk tutup' : 'Klik untuk buka & balas di Ponsel Damar [H]'}
          </p>
        </div>
      </div>
    </Portal>
  );
};
