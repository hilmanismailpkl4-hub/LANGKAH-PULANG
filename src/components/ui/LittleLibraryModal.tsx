import React, { useEffect, useState } from 'react';
import { BookmarkPlus, BookOpen, Sparkles, Type, Volume2, VolumeX, X } from 'lucide-react';
import { sfxEngine } from '../../audio/sfxEngine';
import { voiceManager } from '../../audio/voiceManager';
import { LITTLE_LIBRARY_BOOKS } from '../../data/lakeAndBooks';
import { useGameStore } from '../../store/useGameStore';
import { useMobileViewport } from '../../utils/mobileUtils';
import { Portal } from './Portal';

export const LittleLibraryModal: React.FC = () => {
  const isOpen = useGameStore((s) => s.isLittleLibraryOpen);
  const setOpen = useGameStore((s) => s.setLittleLibraryOpen);
  const flags = useGameStore((s) => s.flags);
  const applyEffect = useGameStore((s) => s.applyEffect);
  const showToast = useGameStore((s) => s.showToast);
  const largeText = useGameStore((s) => s.settings.largeText);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const { isMobile, isCompactLandscape } = useMobileViewport();
  const compact = isMobile || isCompactLandscape;

  const [selectedId, setSelectedId] = useState(LITTLE_LIBRARY_BOOKS[0].id);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return voiceManager.onSpeakingChange(setIsSpeaking);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      voiceManager.stop();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        voiceManager.stop();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const book = LITTLE_LIBRARY_BOOKS.find((b) => b.id === selectedId) ?? LITTLE_LIBRARY_BOOKS[0];
  const savedFlag = `saved_littlelib_${book.id}`;
  const isSaved = flags.includes(savedFlag);

  const handleSaveQuote = () => {
    sfxEngine.play('chime');
    if (!isSaved) {
      applyEffect({
        kejujuranDiri: 1,
        setFlags: [savedFlag],
        journalEntry: {
          id: `je_lib_${book.id}`,
          title: `Taman Baca Mini: ${book.title}`,
          body: `"${book.body}" — catatan ${book.authorLabel} dari Kotak Buku Jalanan Taman Danau Senja.`,
          chapter: useGameStore.getState().chapter,
        },
      });
    }
    showToast(`Cerita "${book.title}" disimpan ke Catatan Harian!`);
  };

  return (
    <Portal>
      <div
        className={`fixed inset-0 z-[9996] flex items-center justify-center bg-dusk-950/82 backdrop-blur-md ${
          compact ? 'p-2' : 'p-4'
        }`}
        onClick={() => {
          voiceManager.stop();
          setOpen(false);
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-warm-300/25 bg-dusk-900/96 text-warm-50 shadow-2xl animate-fadeIn ${
            compact ? 'h-[94dvh]' : 'h-[82vh]'
          }`}
        >
          {/* Header */}
          <div
            className={`flex shrink-0 items-center justify-between border-b border-warm-100/10 bg-dusk-950/60 ${
              compact ? 'px-3.5 py-2' : 'px-6 py-4'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`flex shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ${
                  compact ? 'h-8 w-8' : 'h-10 w-10'
                }`}
              >
                <BookOpen className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
              </div>
              <div>
                {!compact && (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300/85">
                    Taman Kota & Danau Senja
                  </p>
                )}
                <h2 className={`font-serif text-warm-50 ${compact ? 'text-base leading-tight' : 'text-xl'}`}>
                  Kotak Buku Jalanan — Taman Baca Mini
                </h2>
                {!compact && (
                  <p className="text-[11px] text-warm-200/65">
                    5 catatan & cerita pendek titipan warga kota untuk menemani sore yang tenang
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                title={largeText ? 'Ukuran teks normal' : 'Perbesar teks bacaan (nyaman di HP)'}
                onClick={() => updateSettings({ largeText: !largeText })}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                  largeText
                    ? 'border-emerald-300/60 bg-emerald-400/20 text-emerald-200'
                    : 'border-warm-100/15 bg-dusk-900/65 text-warm-200/80 hover:border-warm-200/35 hover:text-warm-50'
                }`}
              >
                <Type className="h-3.5 w-3.5" />
                <span>Aa</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  voiceManager.stop();
                  setOpen(false);
                }}
                className="rounded-lg p-1.5 text-warm-200/70 hover:bg-warm-100/10 hover:text-warm-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* 2 Kolom: Rak Buku Kiri + Halaman Baca Kanan */}
          <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden">
            {/* Rak 5 Buku */}
            <div className="col-span-5 min-h-0 space-y-2 overflow-y-auto subtle-scroll border-r border-warm-100/10 p-3 sm:p-4">
              {LITTLE_LIBRARY_BOOKS.map((item) => {
                const active = item.id === book.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      voiceManager.stop();
                      sfxEngine.play('page');
                      setSelectedId(item.id);
                    }}
                    className={`flex w-full items-start rounded-xl border text-left transition ${
                      compact ? 'gap-2.5 p-2.5' : 'gap-3 p-3.5'
                    } ${
                      active
                        ? 'border-warm-300/60 bg-warm-400/15'
                        : 'border-warm-100/10 bg-dusk-950/60 hover:border-warm-200/30'
                    }`}
                  >
                    <div
                      className="mt-0.5 flex h-11 w-8 shrink-0 items-center justify-center rounded-md border border-white/15 shadow"
                      style={{ backgroundColor: item.coverColor }}
                    >
                      <span className="h-5 w-1 rounded-full" style={{ backgroundColor: item.accentColor }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-sm font-medium text-warm-50 leading-snug">{item.title}</p>
                      <p className="mt-0.5 text-[10px] text-warm-300/80">{item.authorLabel}</p>
                      <p className="mt-1 line-clamp-2 text-[11px] text-warm-200/65">{item.excerpt}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Halaman Baca Cerita */}
            <div className={`col-span-7 flex min-h-0 flex-col justify-between overflow-y-auto subtle-scroll ${compact ? 'p-3.5' : 'p-6'}`}>
              <div className={compact ? 'space-y-2.5' : 'space-y-4'}>
                <div className={`flex flex-wrap items-start justify-between gap-2.5 border-b border-warm-100/10 ${compact ? 'pb-2.5' : 'pb-4'}`}>
                  <div>
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: `${book.coverColor}88`, color: book.accentColor }}
                    >
                      {book.authorLabel}
                    </span>
                    <h3 className={`mt-1.5 font-serif text-warm-50 ${compact ? 'text-lg leading-snug' : 'text-2xl'}`}>
                      {book.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        voiceManager.stop();
                      } else {
                        voiceManager.speak(`lib_${book.id}`, 'damar_batin', book.body);
                      }
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-warm-300/35 bg-warm-400/15 px-3 py-1.5 text-xs text-warm-100 hover:bg-warm-400/25"
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-3.5 w-3.5 text-warm-300" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-warm-300" />
                    )}
                    <span>{isSpeaking ? 'Hentikan' : 'Dengarkan'}</span>
                  </button>
                </div>

                {/* Lembar Kertas Baca Hangat */}
                <div className={`rounded-2xl border border-warm-200/15 bg-[#1b1917]/80 shadow-inner ${compact ? 'p-3.5' : 'p-5'}`}>
                  <p
                    className={`font-serif leading-[1.8] text-warm-100/95 ${
                      largeText
                        ? compact
                          ? 'text-sm sm:text-base'
                          : 'text-base md:text-lg'
                        : compact
                          ? 'text-xs'
                          : 'text-sm md:text-base'
                    }`}
                  >
                    "{book.body}"
                  </p>
                </div>

                {/* Refleksi Batin Damar */}
                <div className={`rounded-xl border border-emerald-300/20 bg-emerald-950/20 ${compact ? 'p-3' : 'p-4'}`}>
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" /> Batin Damar
                  </span>
                  <p
                    className={`mt-1 font-serif italic text-warm-100/90 ${
                      largeText ? (compact ? 'text-sm' : 'text-base') : compact ? 'text-xs' : 'text-sm'
                    }`}
                  >
                    "{book.damarReflection}"
                  </p>
                </div>
              </div>

              <div className={`flex flex-wrap items-center justify-between gap-2 border-t border-warm-100/10 ${compact ? 'mt-3 pt-2.5' : 'mt-5 pt-3.5'}`}>
                <span className="text-[10.5px] text-warm-200/55">
                  {isSaved ? 'Tersimpan di Catatan Harian.' : 'Buku dikembalikan rapi untuk warga berikutnya.'}
                </span>
                <button
                  type="button"
                  onClick={handleSaveQuote}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-warm-400 px-3.5 py-1.5 text-xs font-semibold text-dusk-950 transition hover:bg-warm-300"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>{isSaved ? 'Sudah Dicatat' : 'Catat ke Jurnal'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};
