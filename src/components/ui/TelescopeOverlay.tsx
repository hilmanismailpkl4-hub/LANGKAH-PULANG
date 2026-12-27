import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Compass, Eye, X } from 'lucide-react';
import { sfxEngine } from '../../audio/sfxEngine';
import { ROOFTOP_TELESCOPE_TARGETS } from '../../data/rooftopAndRtData';
import { useGameStore } from '../../store/useGameStore';
import { triggerHaptic, useMobileViewport } from '../../utils/mobileUtils';
import { Portal } from './Portal';

/**
 * Overlay Teropong Koin Optik di Rooftop Menara Nusantara:
 * Menampilkan vignette lensa binokular, pengukur arah, 6 target zoom pemandangan kota nyata,
 * navigasi geser layar (swipe kiri/kanan) di HP, dan tombol panah [←/→] di PC.
 */
export const TelescopeOverlay: React.FC = () => {
  const isOpen = useGameStore((s) => s.isTelescopeOpen);
  const targetIdx = useGameStore((s) => s.telescopeTargetIdx);
  const setOpen = useGameStore((s) => s.setTelescopeOpen);
  const setTargetIdx = useGameStore((s) => s.setTelescopeTargetIdx);
  const hapticsEnabled = useGameStore((s) => s.settings.hapticsEnabled);
  const { isMobile, isCompactLandscape } = useMobileViewport();
  const compact = isMobile || isCompactLandscape;
  const swipeStartXRef = useRef<number | null>(null);

  const total = ROOFTOP_TELESCOPE_TARGETS.length;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        sfxEngine.play('switch');
        setTargetIdx((targetIdx - 1 + total) % total);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        sfxEngine.play('switch');
        setTargetIdx((targetIdx + 1) % total);
      } else if (e.code.startsWith('Digit')) {
        const num = Number(e.code.replace('Digit', ''));
        if (num >= 1 && num <= total) {
          e.preventDefault();
          sfxEngine.play('switch');
          setTargetIdx(num - 1);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, targetIdx, total, setTargetIdx]);

  if (!isOpen) return null;

  const current = ROOFTOP_TELESCOPE_TARGETS[targetIdx % total] ?? ROOFTOP_TELESCOPE_TARGETS[0];

  const handlePrev = () => {
    sfxEngine.play('switch');
    triggerHaptic(10, hapticsEnabled);
    setTargetIdx((targetIdx - 1 + total) % total);
  };
  const handleNext = () => {
    sfxEngine.play('switch');
    triggerHaptic(10, hapticsEnabled);
    setTargetIdx((targetIdx + 1) % total);
  };

  return (
    <Portal>
      <div
        onTouchStart={(e) => {
          swipeStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (swipeStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
          const dx = endX - swipeStartXRef.current;
          swipeStartXRef.current = null;
          if (Math.abs(dx) > 42) {
            if (dx < 0) handleNext();
            else handlePrev();
          }
        }}
        className="pointer-events-auto fixed inset-0 z-[9994] select-none overflow-hidden animate-fadeIn"
      >
        {/* Vignette Lensa Teropong Optik */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 42%, rgba(7, 10, 16, 0.58) 64%, rgba(5, 7, 12, 0.96) 80%)',
          }}
        />

        {/* Garis Bidik Halus (Reticle Optik — proporsional di layar HP mendatar!) */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={`relative rounded-full border border-warm-200/35 ${
              compact ? '-mt-8 h-28 w-28' : 'h-44 w-44'
            }`}
          >
            <span className="absolute left-1/2 top-0 h-4 w-px -translate-x-1/2 bg-warm-200/45" />
            <span className="absolute bottom-0 left-1/2 h-4 w-px -translate-x-1/2 bg-warm-200/45" />
            <span className="absolute left-0 top-1/2 h-px w-4 -translate-y-1/2 bg-warm-200/45" />
            <span className="absolute right-0 top-1/2 h-px w-4 -translate-y-1/2 bg-warm-200/45" />
            <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/80" />
          </div>
        </div>

        {/* Bar Atas: Info Optik & Tombol Keluar */}
        <div
          className={`absolute inset-x-0 flex items-center justify-between ${
            compact ? 'top-2.5 px-3' : 'top-5 px-6'
          }`}
        >
          <div
            className={`flex items-center gap-2 rounded-full border border-warm-200/25 bg-dusk-950/78 text-warm-100 backdrop-blur-md ${
              compact ? 'px-3 py-1 text-[11px]' : 'px-4 py-2 text-xs'
            }`}
          >
            <Eye className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-semibold tracking-wider uppercase">
              {compact ? 'Teropong Rooftop' : 'Teropong Rooftop Menara Nusantara'}
            </span>
            <span className="text-warm-300/60">·</span>
            <span className="font-mono text-[10.5px] text-amber-200">{current.bearingLabel}</span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className={`inline-flex items-center gap-1.5 rounded-full border border-warm-200/25 bg-dusk-950/82 font-semibold text-warm-100 backdrop-blur-md transition hover:bg-warm-400 hover:text-dusk-950 ${
              compact ? 'px-3 py-1 text-[11px]' : 'px-4 py-2 text-xs'
            }`}
          >
            <X className="h-3.5 w-3.5" />
            <span>{isMobile ? 'Tutup' : 'Lepas Teropong [Esc / E]'}</span>
          </button>
        </div>

        {/* Panel Bawah: Deskripsi Landmark & Navigasi 6 Arah */}
        <div
          className={` absolute inset-x-0 mx-auto flex w-full max-w-2xl flex-col items-center ${
            compact ? 'bottom-2 px-3' : 'bottom-6 gap-3 px-4'
          }`}
        >
          <div
            className={`w-full rounded-2xl border border-warm-200/25 bg-dusk-950/84 text-center text-warm-50 shadow-2xl backdrop-blur-md ${
              compact ? 'px-3 py-2' : 'p-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handlePrev}
                className="rounded-xl border border-warm-200/20 bg-white/5 p-1.5 sm:p-2 text-warm-100 transition hover:bg-warm-400 hover:text-dusk-950"
                title="Target sebelumnya [A / ←]"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>

              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300/90">
                  <Compass className="h-3 w-3" /> {current.subtitle}
                </p>
                <h3 className={`font-serif font-semibold text-warm-50 ${compact ? 'text-sm leading-tight' : 'mt-0.5 text-lg md:text-xl'}`}>
                  {current.name}
                </h3>
                <p className={`leading-snug text-warm-200/85 italic ${compact ? 'mt-0.5 line-clamp-2 text-[11px]' : 'mt-1.5 text-xs leading-relaxed'}`}>
                  "{current.caption}"
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl border border-warm-200/20 bg-white/5 p-1.5 sm:p-2 text-warm-100 transition hover:bg-warm-400 hover:text-dusk-950"
                title="Target berikutnya [D / →]"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            {/* Pemilih Cepat 6 Arah (selalu satu baris geser horizontal di layar HP mendatar agar tidak menutupi reticle!) */}
            <div
              className={`overflow-x-auto subtle-scroll border-t border-warm-100/10 ${
                compact ? 'mt-1.5 pt-1.5' : 'mt-3 pt-3'
              }`}
            >
              <div
                className={`flex items-center gap-1.5 ${
                  compact ? 'w-max mx-auto px-1' : 'w-auto flex-wrap justify-center'
                }`}
              >
                {ROOFTOP_TELESCOPE_TARGETS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      sfxEngine.play('switch');
                      triggerHaptic(8, hapticsEnabled);
                      setTargetIdx(idx);
                    }}
                    className={`shrink-0 rounded-full font-medium transition ${
                      compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
                    } ${
                      idx === targetIdx % total
                        ? 'bg-amber-400 text-dusk-950 shadow'
                        : 'border border-warm-200/20 bg-white/5 text-warm-200/80 hover:bg-white/15'
                    }`}
                  >
                    {idx + 1}. {item.name.split('·')[0].trim()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};
