import React, { useEffect, useState } from 'react';
import { Footprints, Sparkles, Sunrise, X } from 'lucide-react';
import { LOCATION_BY_ID } from '../../data/worldLocations';
import { playerRuntime } from '../../store/playerRuntime';
import { useGameStore } from '../../store/useGameStore';
import { LocationId, TimeOfDay } from '../../types/game';
import { detectIsMobileDevice } from '../../utils/mobileUtils';
import { Portal } from './Portal';

const ZEN_MONOLOGUES: Record<LocationId, string> = {
  rumah_damar:
    'Di antara dinding hangat ini, tidak ada gelar yang perlu dibuktikan—cukup hadir seutuhnya.',
  perumahan:
    'Lampu-lampu teras Jl. Melati menyala satu per satu; setiap rumah menyimpan cara pulangnya sendiri.',
  kedai_bima:
    'Aroma kopi hangat dan kayu tua mengingatkan bahwa persahabatan sejati tak pernah menghitung waktu.',
  minimarket:
    'Bahkan di sudut kota yang terjaga 24 jam, selalu ada ruang kecil untuk berhenti menarik napas.',
  toko_musik:
    'Nada-nada lama tidak pernah benar-benar hilang; ia hanya menunggu jari yang kembali jujur memetiknya.',
  perkantoran:
    'Gedung setinggi apa pun hanyalah tempat bekerja—bukan tempat seluruh hidup harus dihabiskan.',
  rooftop:
    'Dari atas angin malam Menara Nusantara, semua cemas yang tadi tampak raksasa mengecil jadi titik cahaya.',
  stasiun_tua:
    'Kereta datang dan pergi tepat waktu, tetapi hati manusia butuh jeda untuk tahu ke mana harus pulang.',
  jembatan_sungai:
    'Air di bawah jembatan terus mengalir tenang, membawa pergi kalimat-kalimat lelah yang tak sempat terucap.',
  taman_danau:
    'Riak Danau Senja memantulkan langit apa adanya—mengajarkan betapa indahnya hati yang tidak tergesa.',
};

const SAWAH_ZEN_LINE =
  'Hamparan padi bergelombang pelan mengikuti angin lembah; yang tumbuh paling bernas selalu merunduk tenang.';
const BAMBOO_NORTH_ZEN_LINE =
  'Desir batang-batang bambu utara dan hangat teh tanah liat menyisakan ruang hening tempat hati kembali utuh.';
const TABEBUYA_ZEN_LINE =
  'Kelopak Tabebuya luruh tanpa suara di tepi jalan stasiun—mengingatkan bahwa yang indah pun tahu kapan harus melepaskan.';
const WEST_BOARDWALK_ZEN_LINE =
  'Dari selasar kayu barat, seluruh Danau Senja terbentang jujur tanpa perlu dikejar oleh jarum jam.';
const HERITAGE_SQUARE_ZEN_LINE =
  'Roda besi tua tahun 1928 berhenti berputar di bawah pohon rindang, membuktikan bahwa berhenti pun punya martabatnya sendiri.';
const SOUTH_RIVER_DECK_ZEN_LINE =
  'Hanya beberapa langkah di barat rumah, aliran sungai selatan dan hamparan sawah berbisik pelan menjagamu pulang.';
const EAST_MELATI_GAZEBO_ZEN_LINE =
  'Gemericik air dari pancuran bambu di timur kompleks mengingatkan bahwa ketenangan sering tinggal tepat di ujung gang sendiri.';
const SW_BOUGAINVILLEA_ZEN_LINE =
  'Kelopak bunga kertas Bougenville bergoyang ringan di angin sore—tidak perlu menjadi raksasa untuk memberi teduh.';
const NE_SUNDIAL_ZEN_LINE =
  'Di atas piringan kuningan tahun 1932, bayangan matahari terus bergeser, tetapi arah pulang di dalam dada tetap sama.';
const SE_TRAIN_LOOKOUT_ZEN_LINE =
  'Setiap jendela kereta sore yang melintas di depan anggrek bulan membawa seseorang yang sedang merindukan meja makan rumahnya.';
const SW_PADDY_GRANARY_ZEN_LINE =
  'Di bawah atap ijuk lumbung padi barat, bulir-bulir gabah yang sabar menunggu musim mengajarkan cara pulang tanpa tergesa.';
const NW_WIND_GAZEBO_ZEN_LINE =
  'Tujuh tabung bambu wulung di punggung bukit barat laut tidak pernah memaksa angin datang—ia hanya siap berdenting saat angin menyapa.';
const SOUTH_MELATI_HYDRO_ZEN_LINE =
  'Di halaman belakang kompleks yang hening, gemericik kolam warga dan barisan sayur hijau mengingatkan bahwa ketenteraman dirawat sedikit demi sedikit setiap hari.';
const NORTH_COURTYARD_ANGKLUNG_ZEN_LINE =
  'Di belakang gedung kerja yang sibuk, lima tabung bambu angklung dan kolam teratai berbisik bahwa harmoni hanya lahir ketika ada ruang kosong di dalamnya.';
const SE_POTTERY_ZEN_LINE =
  'Di atas roda gerabah yang berputar tenang, tanah liat basah mengajarkan bahwa bentuk yang indah lahir dari kesabaran menjaga titik tengah—bukan dari tekanan yang tergesa.';
const NORTH_RIVER_BATIK_ZEN_LINE =
  'Dua helai batik indigo dan soga berkibar tenang di angin Sungai Utara—mengingatkan bahwa sehelai cerita hidup ditulis setetes demi setetes dengan napas yang sabar.';

const NEXT_AUTO_TIME: Record<TimeOfDay, TimeOfDay> = {
  morning: 'rain_dusk',
  rain_dusk: 'sunset', // Memicu pelangi otomatis setelah hujan reda!
  sunset: 'night',
  night: 'morning',
};

/**
 * 1. Mode Renungan Sinematik [Z] — menyembunyikan HUD, menampilkan bar film 2.39:1 + kutipan batin
 *    puitis Damar yang memudar lembut agar pemain leluasa menikmati atmosfer 3D & musik akustik.
 * 2. Penggerak Siklus Langit Otomatis (Auto-Cycle Waktu) saat diaktifkan pemain di HUD.
 */
export const ZenCinemaOverlay: React.FC = () => {
  const screen = useGameStore((s) => s.screen);
  const isZenMode = useGameStore((s) => s.isZenMode);
  const setZenMode = useGameStore((s) => s.setZenMode);
  const currentLocation = useGameStore((s) => s.currentLocation);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const autoTimeCycle = useGameStore((s) => s.autoTimeCycle);
  const setFreeTimeOfDay = useGameStore((s) => s.setFreeTimeOfDay);
  const quickCycleTimeOfDay = useGameStore((s) => s.quickCycleTimeOfDay);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const isRidingScooter = useGameStore((s) => s.isRidingScooter);
  const isRidingBicycle = useGameStore((s) => s.isRidingBicycle);
  const isSitting = useGameStore((s) => s.isSitting);

  const [captionVisible, setCaptionVisible] = useState(true);
  const [zenStroll, setZenStroll] = useState(false);
  const isMobile = detectIsMobileDevice();

  useEffect(() => {
    if (!isZenMode && zenStroll) {
      setZenStroll(false);
      playerRuntime.touchInput.autoWalk = false;
    }
  }, [isZenMode, zenStroll]);

  // Tampilkan kutipan batin puitis selama 7.5 detik setiap kali masuk Mode Sinematik atau pindah lokasi
  useEffect(() => {
    if (!isZenMode) return;
    setCaptionVisible(true);
    const id = window.setTimeout(() => {
      setCaptionVisible(false);
    }, 7500);
    return () => window.clearTimeout(id);
  }, [isZenMode, currentLocation, timeOfDay]);

  // Siklus Waktu Otomatis Hidup setiap 95 detik saat mode jelajah aktif
  useEffect(() => {
    if (screen !== 'playing' || !autoTimeCycle) return;
    const id = window.setInterval(() => {
      const st = useGameStore.getState();
      if (st.screen !== 'playing' || st.activeDialogue || st.isPauseOpen) return;
      const next = NEXT_AUTO_TIME[st.timeOfDay];
      setFreeTimeOfDay(next);
    }, 95000);
    return () => window.clearInterval(id);
  }, [screen, autoTimeCycle, setFreeTimeOfDay]);

  if (screen !== 'playing' || !isZenMode || activeDialogue || isPauseOpen) {
    return null;
  }

  const [px, , pz] = playerRuntime.position;
  const inSouthRiverDeck = px < -37 && px > -43 && pz > 64;
  const inSwPaddyGranary = px < -93 && pz > 57 && pz < 68;
  const inPaddyValley = !inSouthRiverDeck && !inSwPaddyGranary && px < -58 && pz > 45;
  const inNwWindGazebo = px < -94 && pz < -48;
  const inNorthRiverBatik = px >= -67 && px < -56 && pz < -48;
  const inNorthBamboo = !inNwWindGazebo && !inNorthRiverBatik && px < -68 && pz < -46;
  const inWestBoardwalk = px < -96 && pz > -38 && pz < -18;
  const inSwBougainvillea = px < -84 && pz > 24 && pz < 36;
  const inEastMelatiGazebo = px > 40 && px < 60 && pz > 70;
  const inSouthMelatiHydro = px > 21 && px <= 36 && pz > 77;
  const inNorthCourtyardAngklung = px > 25 && px < 42 && pz < -48;
  const inSePotteryPavilion = px > 56 && px <= 71 && pz > 71;
  const inSeTrainLookout = px > 72 && pz > 55;
  const inNeSundialGarden = px > 74 && pz < -34;
  const inHeritageSquare = !inSeTrainLookout && px > 73 && pz > 30;
  const inTabebuyaCorridor = !inHeritageSquare && !inNeSundialGarden && !inSeTrainLookout && px > 56 && px < 72 && Math.abs(pz) > 18;
  const locTitle = inSouthRiverDeck
    ? 'Dermaga Bambu Sungai Selatan'
    : inEastMelatiGazebo
      ? 'Pendopo Pancuran Bambu Timur Melati'
      : inSouthMelatiHydro
        ? 'Kolam Nila & Kebun Hidroponik RT 04'
        : inNorthCourtyardAngklung
          ? 'Taman Harmoni & Angklung Pelataran Utara'
          : inSePotteryPavilion
            ? 'Saung Gerabah & Kendi Tenggara'
            : inSeTrainLookout
        ? 'Gardu Pandang Kereta & Anggrek Tenggara'
        : inSwBougainvillea
          ? 'Pergola Bougenville Taman Kota'
          : inNeSundialGarden
            ? 'Taman Jam Matahari 1932 Stasiun Utara'
            : inSwPaddyGranary
              ? 'Bale Lumbung Padi Lembah Barat'
              : inNwWindGazebo
                ? 'Pendopo Lonceng Angin Barat Laut'
                : inNorthRiverBatik
                  ? 'Bale Batik Tulis & Indigo Sungai Utara'
                  : inPaddyValley
              ? 'Lembah Sawah Senja'
              : inNorthBamboo
                ? 'Paviliun Bambu Teduh Utara'
                : inWestBoardwalk
                  ? 'Selasar Barat Danau Senja'
                  : inHeritageSquare
                    ? 'Taman Heritage Lokomotif 1928'
                    : inTabebuyaCorridor
                      ? 'Koridor Tabebuya Jl. Stasiun Timur'
                      : LOCATION_BY_ID[currentLocation].name;
  const poeticLine = inSouthRiverDeck
    ? SOUTH_RIVER_DECK_ZEN_LINE
    : inEastMelatiGazebo
      ? EAST_MELATI_GAZEBO_ZEN_LINE
      : inSouthMelatiHydro
        ? SOUTH_MELATI_HYDRO_ZEN_LINE
        : inNorthCourtyardAngklung
          ? NORTH_COURTYARD_ANGKLUNG_ZEN_LINE
          : inSePotteryPavilion
            ? SE_POTTERY_ZEN_LINE
            : inSeTrainLookout
        ? SE_TRAIN_LOOKOUT_ZEN_LINE
        : inSwBougainvillea
          ? SW_BOUGAINVILLEA_ZEN_LINE
          : inNeSundialGarden
            ? NE_SUNDIAL_ZEN_LINE
            : inSwPaddyGranary
              ? SW_PADDY_GRANARY_ZEN_LINE
              : inNwWindGazebo
                ? NW_WIND_GAZEBO_ZEN_LINE
                : inNorthRiverBatik
                  ? NORTH_RIVER_BATIK_ZEN_LINE
                  : inPaddyValley
              ? SAWAH_ZEN_LINE
              : inNorthBamboo
                ? BAMBOO_NORTH_ZEN_LINE
                : inWestBoardwalk
                  ? WEST_BOARDWALK_ZEN_LINE
                  : inHeritageSquare
                    ? HERITAGE_SQUARE_ZEN_LINE
                    : inTabebuyaCorridor
                      ? TABEBUYA_ZEN_LINE
                      : ZEN_MONOLOGUES[currentLocation];

  return (
    <Portal>
      <div className="pointer-events-none fixed inset-0 z-[9991] flex flex-col justify-between select-none">
        {/* Letterbox Sinematik Atas */}
        <div className="flex h-[10vh] min-h-[46px] items-center justify-between gap-2 bg-gradient-to-b from-black/95 via-black/85 to-transparent px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-warm-200/70">
            <Sparkles className="h-3 w-3 shrink-0 text-warm-300" />
            <span className="truncate">Sinematik · {locTitle}</span>
          </div>
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            {!isRidingScooter && !isRidingBicycle && !isSitting && (
              <button
                type="button"
                onClick={() => {
                  const next = !zenStroll;
                  setZenStroll(next);
                  playerRuntime.touchInput.autoWalk = next;
                }}
                className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] backdrop-blur-md transition ${
                  zenStroll
                    ? 'border-emerald-300 bg-emerald-400/25 text-emerald-100'
                    : 'border-warm-200/20 bg-dusk-950/70 text-warm-200/85 hover:border-warm-300/60'
                }`}
                title="Biarkan Damar berjalan santai otomatis sambil memutar kamera"
              >
                <Footprints className="h-3 w-3" />
                <span>{zenStroll ? 'Jalan ON' : 'Jalan Santai'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={quickCycleTimeOfDay}
              className="flex items-center gap-1 rounded-full border border-warm-200/20 bg-dusk-950/70 px-2.5 py-1 text-[10px] text-warm-200/85 backdrop-blur-md transition hover:border-warm-300/60 hover:text-warm-50"
              title="Ganti suasana langit (Pagi / Senja / Hujan / Malam)"
            >
              <Sunrise className="h-3 w-3 text-amber-300" />
              <span>Langit</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setZenStroll(false);
                playerRuntime.touchInput.autoWalk = false;
                setZenMode(false);
              }}
              className="flex items-center gap-1 rounded-full border border-warm-200/20 bg-dusk-950/70 px-2.5 py-1 text-[10px] text-warm-200/85 backdrop-blur-md transition hover:border-warm-300/60 hover:text-warm-50"
            >
              <X className="h-3 w-3" />
              <span>{isMobile ? 'Tutup' : 'Tutup [Z / Esc]'}</span>
            </button>
          </div>
        </div>

        {/* Letterbox Sinematik Bawah + Kutipan Batin Kontekstual */}
        <div className="flex h-[12vh] min-h-[62px] flex-col items-center justify-center bg-gradient-to-t from-black/95 via-black/88 to-transparent px-6 text-center">
          <p
            className={`max-w-2xl font-serif text-xs sm:text-sm italic text-warm-100/95 transition-opacity duration-1000 ${
              captionVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            "{poeticLine}"
          </p>
        </div>
      </div>
    </Portal>
  );
};
