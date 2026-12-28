import React, { useEffect, useState } from 'react';
import { BookmarkPlus, Newspaper, Type, Volume2, VolumeX, X } from 'lucide-react';
import { sfxEngine } from '../../audio/sfxEngine';
import { voiceManager } from '../../audio/voiceManager';
import { STATION_NEWS_ARTICLES, STATION_NEWS_EDITION } from '../../data/stationNewsData';
import { useGameStore } from '../../store/useGameStore';
import { useMobileViewport } from '../../utils/mobileUtils';
import { Portal } from './Portal';

const TIME_EDITION_LABEL = {
  morning: 'Edisi Pagi',
  sunset: 'Edisi Sore',
  rain_dusk: 'Edisi Sore Berhujan',
  night: 'Edisi Malam',
};

/**
 * Pembaca Koran Broadsheet Klasik ("Harian Warta Senja") di Kios Stasiun Kereta Tua Senja.
 */
export const NewsstandModal: React.FC = () => {
  const isOpen = useGameStore((s) => s.isNewsstandOpen);
  const setOpen = useGameStore((s) => s.setNewsstandOpen);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const flags = useGameStore((s) => s.flags);
  const applyEffect = useGameStore((s) => s.applyEffect);
  const showToast = useGameStore((s) => s.showToast);
  const largeText = useGameStore((s) => s.settings.largeText);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const { isMobile, isCompactLandscape } = useMobileViewport();
  const compact = isMobile || isCompactLandscape;
  const [selectedId, setSelectedId] = useState(STATION_NEWS_ARTICLES[0].id);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return voiceManager.onSpeakingChange(setIsSpeaking);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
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

  const activeArticle =
    STATION_NEWS_ARTICLES.find((a) => a.id === selectedId) ?? STATION_NEWS_ARTICLES[0];
  const savedFlag = `clipped_news_${activeArticle.id}`;
  const isClipped = flags.includes(savedFlag);

  const handleClipArticle = () => {
    sfxEngine.play('chime');
    if (!isClipped) {
      applyEffect({
        kejujuranDiri: 1,
        setFlags: [savedFlag],
        journalEntry: {
          id: `je_news_${activeArticle.id}`,
          title: `Kliping Warta Senja: ${activeArticle.headline}`,
          body: `${activeArticle.summary} — (${STATION_NEWS_EDITION.paperName}, ${TIME_EDITION_LABEL[timeOfDay]}).`,
          chapter: useGameStore.getState().chapter,
        },
      });
    }
    showToast(`Kliping "${activeArticle.headline}" disimpan ke Catatan Harian!`);
  };

  return (
    <Portal>
      <div
        className={`fixed inset-0 z-[9996] flex items-center justify-center bg-dusk-950/84 backdrop-blur-md ${
          compact ? 'p-2' : 'p-4'
        }`}
        onClick={() => setOpen(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`flex w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#c8bc9e] bg-[#f4ede0] text-[#241e18] shadow-2xl animate-fadeIn ${
            compact ? 'max-h-[94dvh]' : 'max-h-[88vh]'
          }`}
        >
          {/* Kepala Koran Klasik (Masthead Broadsheet — satu baris ringkas di layar HP mendatar!) */}
          <div className={`shrink-0 border-b-2 border-[#2b241d] bg-[#ede4d1] ${compact ? 'px-3.5 py-2' : 'px-6 py-4'}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex shrink-0 items-center justify-center rounded-lg border border-[#2b241d]/25 bg-[#1b4332] text-[#fefae0] ${
                    compact ? 'h-8 w-8' : 'h-10 w-10'
                  }`}
                >
                  <Newspaper className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
                </div>
                <div>
                  <h2 className={`font-serif font-bold tracking-tight text-[#1c1712] ${compact ? 'text-lg leading-tight' : 'text-2xl md:text-3xl'}`}>
                    {STATION_NEWS_EDITION.paperName}
                  </h2>
                  <p className="text-[10.5px] font-medium text-[#5c5042]">
                    {compact
                      ? `${TIME_EDITION_LABEL[timeOfDay]} · ${STATION_NEWS_EDITION.priceLabel}`
                      : STATION_NEWS_EDITION.tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-[#5c5042] hover:bg-black/10 hover:text-[#1c1712]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!compact && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#2b241d]/25 pt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5c5042]">
                <span>Stasiun Kereta Tua Senja · {TIME_EDITION_LABEL[timeOfDay]}</span>
                <span>Harga Eceran: {STATION_NEWS_EDITION.priceLabel}</span>
              </div>
            )}
          </div>

          {/* Isi Broadsheet: Daftar Kolom Kiri + Artikel Utama Kanan */}
          <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden">
            {/* Sidebar Kolom Rubrik */}
            <div className="col-span-4 min-h-0 overflow-y-auto subtle-scroll border-r border-[#2b241d]/15 bg-[#efe7d6] p-3 sm:p-4">
              <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6b5d4d]">
                Daftar Berita Hari Ini
              </p>
              <div className="space-y-2">
                {STATION_NEWS_ARTICLES.map((art) => {
                  const selected = art.id === activeArticle.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => {
                        voiceManager.stop();
                        sfxEngine.play('page');
                        setSelectedId(art.id);
                      }}
                      className={`w-full rounded-xl border text-left transition ${compact ? 'p-2.5' : 'p-3'} ${
                        selected
                          ? 'border-[#1b4332] bg-[#faf6ec] shadow-sm'
                          : 'border-[#c8bc9e]/60 bg-[#f6efe1]/60 hover:bg-[#faf6ec]'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1b4332]">
                        {art.section}
                      </span>
                      <p className="mt-1 font-serif text-sm font-semibold leading-snug text-[#1f1a15]">
                        {art.headline}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Area Baca Artikel Broadsheet */}
            <div className={`col-span-8 min-h-0 overflow-y-auto subtle-scroll ${compact ? 'p-3.5' : 'p-6 md:p-7'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-block rounded bg-[#1b4332] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-[#fefae0]">
                  {activeArticle.section}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeaking) {
                        voiceManager.stop();
                      } else {
                        voiceManager.speak(
                          `news_${activeArticle.id}`,
                          'narator',
                          `${activeArticle.headline}. ${activeArticle.summary} ${activeArticle.paragraphs.join(' ')}`,
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1b4332]/35 bg-[#1b4332]/10 px-3 py-1 text-[11px] font-semibold text-[#1b4332] transition hover:bg-[#1b4332] hover:text-[#fefae0]"
                  >
                    {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{isSpeaking ? 'Hentikan' : 'Dengarkan'}</span>
                  </button>
                  <button
                    type="button"
                    title={largeText ? 'Ukuran teks normal' : 'Perbesar teks koran (nyaman di HP)'}
                    onClick={() => updateSettings({ largeText: !largeText })}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      largeText
                        ? 'border-[#1b4332] bg-[#1b4332] text-[#fefae0]'
                        : 'border-[#1b4332]/35 bg-[#1b4332]/10 text-[#1b4332] hover:bg-[#1b4332] hover:text-[#fefae0]'
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    <span>Aa</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClipArticle}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1b4332]/35 bg-[#1b4332]/10 px-3 py-1 text-[11px] font-semibold text-[#1b4332] transition hover:bg-[#1b4332] hover:text-[#fefae0]"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    <span>{isClipped ? 'Sudah Dikliping' : 'Simpan Kliping ke Jurnal'}</span>
                  </button>
                </div>
              </div>
              <h3 className={`mt-2 font-serif font-bold leading-snug text-[#1a1510] ${compact ? 'text-lg' : 'text-2xl'}`}>
                {activeArticle.headline}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#6b5d4d]">{activeArticle.byline}</p>

              <p
                className={`border-y border-[#2b241d]/20 font-serif italic text-[#3d3328] ${
                  largeText
                    ? compact
                      ? 'mt-2.5 py-2 text-sm'
                      : 'mt-4 py-3 text-base'
                    : compact
                      ? 'mt-2.5 py-2 text-xs'
                      : 'mt-4 py-3 text-sm'
                }`}
              >
                {activeArticle.summary}
              </p>

              <div
                className={`leading-relaxed text-[#2c251e] ${
                  largeText
                    ? compact
                      ? 'mt-2.5 space-y-2.5 text-sm'
                      : 'mt-4 space-y-3.5 text-base'
                    : compact
                      ? 'mt-2.5 space-y-2.5 text-xs'
                      : 'mt-4 space-y-3.5 text-sm'
                }`}
              >
                {activeArticle.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div
                className={`mt-6 rounded-xl border border-[#c8bc9e] bg-[#ebe2ce]/75 px-4 py-3 italic text-[#4d4134] ${
                  largeText ? 'text-sm' : 'text-xs'
                }`}
              >
                {activeArticle.closingNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
};
