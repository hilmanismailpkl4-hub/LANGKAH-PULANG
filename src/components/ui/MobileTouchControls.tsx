import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpFromLine,
  Bell,
  Bike,
  Crosshair,
  Footprints,
  Hand,
  LogOut,
  MessageSquareHeart,
  Sparkles,
  Umbrella,
  Wind,
} from 'lucide-react';
import { playerRuntime } from '../../store/playerRuntime';
import { useGameStore } from '../../store/useGameStore';
import { triggerHaptic, useMobileViewport } from '../../utils/mobileUtils';
import { Portal } from './Portal';

function dispatchVirtualKey(code: string) {
  window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true }));
  window.setTimeout(() => {
    window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
  }, 40);
}

function resolveShortActionVerb(label?: string): string {
  if (!label) return 'Dekati';
  const low = label.toLowerCase();
  if (low.includes('bicara') || low.includes('sapa') || low.includes('obrol') || low.includes('tanya')) return 'Bicara';
  if (low.includes('duduk') || low.includes('rebahan') || low.includes('istirahat')) return 'Duduk';
  if (low.includes('kendarai') || low.includes('kayuh') || low.includes('naik') || low.includes('ojek')) return 'Naik';
  if (low.includes('pesan') || low.includes('jajan') || low.includes('masak') || low.includes('seduh')) return 'Pesan';
  if (low.includes('baca') || low.includes('lihat surat')) return 'Baca';
  if (low.includes('buka') || low.includes('masuk')) return 'Buka';
  if (low.includes('main') || low.includes('petik') || low.includes('pancing') || low.includes('goyang') || low.includes('angklung') || low.includes('saron') || low.includes('putar roda')) return 'Main';
  if (low.includes('tabur') || low.includes('pakan') || low.includes('beri ')) return 'Beri';
  if (low.includes('siram') || low.includes('rawat') || low.includes('semai')) return 'Rawat';
  if (low.includes('teropong') || low.includes('intip')) return 'Lihat';
  if (low.includes('ketuk') || low.includes('sentuh') || low.includes('bunyikan')) return 'Sentuh';
  return 'Periksa';
}

/**
 * Kontrol Sentuh Ergonomis untuk Versi Landscape HP:
 * - Kiri Bawah: Virtual Analog Joystick 360° (berjalan, lari, kemudi skuter & sepeda) + toggle Lari.
 * - Area Layar Kosong: Geser jari untuk putar kamera 360° & cubit 2 jari untuk zoom (ditangani PlayerController).
 * - Kanan Bawah: Tombol Aksi Utama kontekstual (Interaksi [E], Berdiri, Turun Motor/Sepeda, Klakson/Bel, Tarik Kail/Layangan)
 *   + tombol cepat Sapa, Ngobrol Keluarga & Payung Hujan.
 */
export const MobileTouchControls: React.FC = () => {
  const { isMobile } = useMobileViewport();

  const screen = useGameStore((s) => s.screen);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const activeDialogue = useGameStore((s) => s.activeDialogue);
  const isMapJournalOpen = useGameStore((s) => s.isMapJournalOpen);
  const isPauseOpen = useGameStore((s) => s.isPauseOpen);
  const isQuickGraphicsOpen = useGameStore((s) => s.isQuickGraphicsOpen);
  const isPhotoMode = useGameStore((s) => s.isPhotoMode);
  const isZenMode = useGameStore((s) => s.isZenMode);
  const isCongklakOpen = useGameStore((s) => s.isCongklakOpen);
  const isPhoneOpen = useGameStore((s) => s.isPhoneOpen);
  const isGuitarOpen = useGameStore((s) => s.isGuitarOpen);
  const isNadiaLetterOpen = useGameStore((s) => s.isNadiaLetterOpen);
  const isBagOpen = useGameStore((s) => s.isBagOpen);
  const activeCulinarySpot = useGameStore((s) => s.activeCulinarySpot);
  const isWardrobeOpen = useGameStore((s) => s.isWardrobeOpen);
  const isLittleLibraryOpen = useGameStore((s) => s.isLittleLibraryOpen);
  const isBookStallOpen = useGameStore((s) => s.isBookStallOpen);
  const isKitchenOpen = useGameStore((s) => s.isKitchenOpen);
  const isPhotoAlbumOpen = useGameStore((s) => s.isPhotoAlbumOpen);
  const isFridgeNotesOpen = useGameStore((s) => s.isFridgeNotesOpen);
  const isNewsstandOpen = useGameStore((s) => s.isNewsstandOpen);
  const isMailboxOpen = useGameStore((s) => s.isMailboxOpen);
  const isRtBoardOpen = useGameStore((s) => s.isRtBoardOpen);
  const isTelescopeOpen = useGameStore((s) => s.isTelescopeOpen);

  const isRidingScooter = useGameStore((s) => s.isRidingScooter);
  const isRidingBicycle = useGameStore((s) => s.isRidingBicycle);
  const isSitting = useGameStore((s) => s.isSitting);
  const isFlyingKite = useGameStore((s) => s.isFlyingKite);
  const isFishing = useGameStore((s) => s.isFishing);
  const fishingBiteReady = useGameStore((s) => s.fishingBiteReady);
  const reelFishingCatch = useGameStore((s) => s.reelFishingCatch);
  const isFamilyWalkActive = useGameStore((s) => s.isFamilyWalkActive);
  const triggerCasualFamilyChat = useGameStore((s) => s.triggerCasualFamilyChat);
  const toggleUmbrella = useGameStore((s) => s.toggleUmbrella);
  const umbrellaForcedOff = useGameStore((s) => s.umbrellaForcedOff);
  const interactPrompt = useGameStore((s) => s.interactPrompt);
  const hapticsEnabled = useGameStore((s) => s.settings.hapticsEnabled);

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintLocked, setSprintLocked] = useState(false);
  const [rimSprinting, setRimSprinting] = useState(false);
  const [autoWalkOn, setAutoWalkOn] = useState(false);
  const [gasPressed, setGasPressed] = useState(false);
  const [brakePressed, setBrakePressed] = useState(false);

  const stickBaseRef = useRef<HTMLDivElement>(null);
  const activeTouchIdRef = useRef<number | null>(null);
  const lastFastTapMsRef = useRef(0);
  const maxRadius = 40;

  const isBlocked =
    !isMobile ||
    screen !== 'playing' ||
    Boolean(activeDialogue) ||
    isMapJournalOpen ||
    isPauseOpen ||
    isQuickGraphicsOpen ||
    isPhotoMode ||
    isZenMode ||
    isCongklakOpen ||
    isPhoneOpen ||
    isGuitarOpen ||
    isNadiaLetterOpen ||
    isBagOpen ||
    Boolean(activeCulinarySpot) ||
    isWardrobeOpen ||
    isLittleLibraryOpen ||
    isBookStallOpen ||
    isKitchenOpen ||
    isPhotoAlbumOpen ||
    isFridgeNotesOpen ||
    isNewsstandOpen ||
    isMailboxOpen ||
    isRtBoardOpen ||
    isTelescopeOpen;

  // Pastikan joystick & pedal kendaraan kembali ke posisi netral jika modal terbuka atau turun dari kendaraan
  useEffect(() => {
    if (isBlocked) {
      activeTouchIdRef.current = null;
      setKnobOffset({ x: 0, y: 0 });
      setAutoWalkOn(false);
      setGasPressed(false);
      setBrakePressed(false);
      playerRuntime.touchInput.moveX = 0;
      playerRuntime.touchInput.moveZ = 0;
      playerRuntime.touchInput.autoWalk = false;
      playerRuntime.touchInput.vehicleGasHeld = false;
      playerRuntime.touchInput.vehicleBrakeHeld = false;
    }
  }, [isBlocked]);

  useEffect(() => {
    if (!isRidingScooter && !isRidingBicycle) {
      setGasPressed(false);
      setBrakePressed(false);
      playerRuntime.touchInput.vehicleGasHeld = false;
      playerRuntime.touchInput.vehicleBrakeHeld = false;
    }
  }, [isRidingScooter, isRidingBicycle]);

  useEffect(() => {
    playerRuntime.touchInput.sprint = sprintLocked;
  }, [sprintLocked]);

  // Sinkronkan tampilan visual joystick & pedal saat pindah aplikasi / panggilan masuk
  useEffect(() => {
    const resetVisualState = () => {
      activeTouchIdRef.current = null;
      setKnobOffset({ x: 0, y: 0 });
      setRimSprinting(false);
      setAutoWalkOn(false);
      setGasPressed(false);
      setBrakePressed(false);
    };
    const onVis = () => {
      if (document.visibilityState === 'hidden') resetVisualState();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', resetVisualState);
    window.addEventListener('pagehide', resetVisualState);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', resetVisualState);
      window.removeEventListener('pagehide', resetVisualState);
    };
  }, []);

  if (isBlocked) return null;

  const updateStickFromPoint = (clientX: number, clientY: number) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const rawDist = Math.hypot(dx, dy);
    const isPushingRim = rawDist > maxRadius * 0.86;
    if (rawDist > maxRadius) {
      dx = (dx / rawDist) * maxRadius;
      dy = (dy / rawDist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });
    setRimSprinting(isPushingRim);
    playerRuntime.touchInput.moveX = dx / maxRadius;
    playerRuntime.touchInput.moveZ = dy / maxRadius;
    playerRuntime.touchInput.sprint = sprintLocked || isPushingRim;

    if (dy > maxRadius * 0.4 && autoWalkOn) {
      setAutoWalkOn(false);
      playerRuntime.touchInput.autoWalk = false;
    }

    // Jika sedang duduk/memancing/layangan lalu menggeser joystick jauh, otomatis berdiri seperti WASD
    if ((isSitting || isFishing || isFlyingKite) && rawDist > maxRadius * 0.55) {
      dispatchVirtualKey('KeyW');
    }
  };

  const resetStick = () => {
    activeTouchIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    setRimSprinting(false);
    playerRuntime.touchInput.moveX = 0;
    playerRuntime.touchInput.moveZ = 0;
    playerRuntime.touchInput.sprint = sprintLocked;
  };

  const handleStickTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activeTouchIdRef.current !== null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    activeTouchIdRef.current = t.identifier;
    updateStickFromPoint(t.clientX, t.clientY);
  };

  const handleStickTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activeTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === activeTouchIdRef.current) {
        updateStickFromPoint(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleStickTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activeTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === activeTouchIdRef.current) {
        resetStick();
        break;
      }
    }
  };

  const inVehicle = isRidingScooter || isRidingBicycle;
  const inActivity = isSitting || isFishing || isFlyingKite;

  // Respons sentuh instan saat multi-touch (ibu jari kiri tetap menggoyang joystick sambil ibu jari kanan mengetuk tombol aksi!)
  const bindFastTap = (fn: () => void) => ({
    onTouchEnd: (e: React.TouchEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      const now = performance.now();
      if (now - lastFastTapMsRef.current < 150) return;
      lastFastTapMsRef.current = now;
      fn();
    },
    onClick: () => {
      if (performance.now() - lastFastTapMsRef.current < 420) return;
      fn();
    },
  });

  return (
    <Portal>
      <div className="pointer-events-none fixed inset-0 z-[9992] select-none">
        {/* === KIRI BAWAH: VIRTUAL ANALOG JOYSTICK + TOMBOL LARI === */}
        <div
          className="pointer-events-auto fixed flex flex-col items-center gap-2"
          style={{
            left: 'max(14px, env(safe-area-inset-left))',
            bottom: 'max(14px, env(safe-area-inset-bottom))',
          }}
        >
          {!inVehicle && !inActivity && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onTouchStart={(e) => e.stopPropagation()}
                {...bindFastTap(() => {
                  triggerHaptic(10, hapticsEnabled);
                  setSprintLocked((prev) => !prev);
                })}
                className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition active:scale-95 ${
                  sprintLocked
                    ? 'border-warm-300 bg-warm-400 text-dusk-950 shadow-lg'
                    : 'border-warm-100/20 bg-dusk-950/65 text-warm-100/85'
                }`}
              >
                <Footprints className="h-3 w-3" />
                <span>{sprintLocked ? 'Lari' : 'Jalan'}</span>
              </button>
              <button
                type="button"
                onTouchStart={(e) => e.stopPropagation()}
                {...bindFastTap(() => {
                  triggerHaptic(12, hapticsEnabled);
                  setAutoWalkOn((prev) => {
                    const next = !prev;
                    playerRuntime.touchInput.autoWalk = next;
                    return next;
                  });
                })}
                className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold backdrop-blur-md transition active:scale-95 ${
                  autoWalkOn
                    ? 'border-emerald-300 bg-emerald-400 text-dusk-950 shadow-lg'
                    : 'border-warm-100/20 bg-dusk-950/65 text-warm-100/85'
                }`}
              >
                {autoWalkOn ? 'Auto ON' : 'Auto'}
              </button>
            </div>
          )}

          {/* Area Tangkap Ibu Jari Kiri Lega (mencegah jempol meleset memutar kamera saat mulai berjalan!) */}
          <div
            onTouchStart={handleStickTouchStart}
            onTouchMove={handleStickTouchMove}
            onTouchEnd={handleStickTouchEnd}
            onTouchCancel={handleStickTouchEnd}
            style={{ touchAction: 'none' }}
            className="-m-3 p-3 touch-none"
          >
            <div
              ref={stickBaseRef}
              className={`relative flex h-[112px] w-[112px] items-center justify-center rounded-full border-2 bg-dusk-950/45 shadow-2xl backdrop-blur-sm transition-colors ${
                (sprintLocked || rimSprinting) && !inVehicle
                  ? 'border-amber-300/60 ring-2 ring-amber-300/20'
                  : 'border-warm-200/25'
              }`}
            >
              {/* Penanda Arah Halus */}
              <span className="pointer-events-none absolute top-1.5 text-[9px] font-bold text-warm-200/45">
                {inVehicle ? 'GAS' : '▲'}
              </span>
              <span className="pointer-events-none absolute bottom-1.5 text-[9px] font-bold text-warm-200/45">
                {inVehicle ? 'REM' : '▼'}
              </span>
              <span className="pointer-events-none absolute left-2 text-[9px] font-bold text-warm-200/40">◀</span>
              <span className="pointer-events-none absolute right-2 text-[9px] font-bold text-warm-200/40">▶</span>

              {/* Knob Thumbstick */}
              <div
                className={`pointer-events-none h-11 w-11 rounded-full border-2 shadow-lg transition-colors ${
                  (sprintLocked || rimSprinting) && !inVehicle
                    ? 'border-amber-100 bg-amber-300/85'
                    : 'border-warm-200/70 bg-warm-300/75'
                }`}
                style={{
                  transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
                }}
              />
            </div>
          </div>
        </div>

        {/* === KANAN BAWAH: CLUSTER TOMBOL AKSI KONTEKSTUAL + LOMPAT === */}
        <div
          className="pointer-events-auto fixed flex items-end gap-2.5 touch-none"
          style={{
            right: 'max(14px, env(safe-area-inset-right))',
            bottom: 'max(14px, env(safe-area-inset-bottom))',
            touchAction: 'none',
          }}
          onTouchStart={(e) => e.stopPropagation()}
        >
          {/* Tombol Sekunder Pendamping (Kiri dari Tombol Utama) */}
          <div className="flex flex-col items-end gap-2">
            {/* Baris Kecil: Payung saat Hujan / Ngobrol saat Jalan Keluarga / Sapa */}
            <div className="flex items-center gap-1.5">
              {timeOfDay === 'rain_dusk' && !inVehicle && (
                <button
                  type="button"
                  {...bindFastTap(toggleUmbrella)}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md active:scale-90 ${
                    umbrellaForcedOff
                      ? 'border-warm-100/20 bg-dusk-950/65 text-warm-200/80'
                      : 'border-sky-300/70 bg-sky-900/75 text-sky-200 shadow'
                  }`}
                  aria-label="Payung Hujan"
                >
                  <Umbrella className="h-4 w-4" />
                </button>
              )}

              {isFamilyWalkActive && !inVehicle && (
                <button
                  type="button"
                  {...bindFastTap(triggerCasualFamilyChat)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-300/50 bg-rose-950/75 text-rose-200 shadow backdrop-blur-md active:scale-90"
                  aria-label="Ngobrol Keluarga"
                >
                  <MessageSquareHeart className="h-4 w-4" />
                </button>
              )}

              {!inVehicle && !inActivity && (
                <>
                  <button
                    type="button"
                    {...bindFastTap(() => {
                      triggerHaptic(8, hapticsEnabled);
                      dispatchVirtualKey('KeyC');
                    })}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-100/25 bg-dusk-950/65 text-warm-100 shadow backdrop-blur-md active:scale-90"
                    aria-label="Pusatkan Kamera di Belakang Damar"
                    title="Pusatkan Kamera"
                  >
                    <Crosshair className="h-4 w-4 text-warm-300" />
                  </button>
                  <button
                    type="button"
                    {...bindFastTap(() => dispatchVirtualKey('KeyF'))}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-100/25 bg-dusk-950/65 text-warm-100 shadow backdrop-blur-md active:scale-90"
                    aria-label="Lambaikan Tangan"
                  >
                    <Hand className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Tombol Lompat Saat Jalan Kaki / Lari */}
            {!inVehicle && !inActivity && (
              <button
                type="button"
                onTouchStart={(e) => {
                  e.stopPropagation();
                  playerRuntime.touchInput.jumpQueued = true;
                }}
                onClick={() => {
                  playerRuntime.touchInput.jumpQueued = true;
                }}
                className="flex h-[52px] w-[52px] flex-col items-center justify-center rounded-full border-2 border-warm-200/45 bg-dusk-950/75 text-warm-100 shadow-xl backdrop-blur-md active:scale-90"
                aria-label="Lompat"
              >
                <ArrowUpFromLine className="h-4 w-4 text-warm-300" />
                <span className="text-[9px] font-bold">Lompat</span>
              </button>
            )}

            {/* Tombol Aksi Khusus Kendaraan: Kamera, Klakson/Bel, Parkir & Pedal Rem/Mundur */}
            {inVehicle && (
              <>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    {...bindFastTap(() => {
                      triggerHaptic(8, hapticsEnabled);
                      dispatchVirtualKey('KeyC');
                    })}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-warm-100/25 bg-dusk-950/75 text-warm-100 shadow backdrop-blur-md active:scale-90"
                    aria-label="Pusatkan Kamera Kendaraan"
                    title="Pusatkan Kamera"
                  >
                    <Crosshair className="h-4 w-4 text-warm-300" />
                  </button>
                  <button
                    type="button"
                    {...bindFastTap(() => {
                      triggerHaptic(10, hapticsEnabled);
                      dispatchVirtualKey('Space');
                    })}
                    className="flex h-10 items-center gap-1.5 rounded-full border border-amber-300/55 bg-dusk-950/80 px-3 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur-md active:scale-95"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span>{isRidingBicycle ? 'Bel' : 'Klakson'}</span>
                  </button>
                  <button
                    type="button"
                    {...bindFastTap(() => {
                      triggerHaptic(14, hapticsEnabled);
                      dispatchVirtualKey('KeyE');
                    })}
                    className="flex h-10 items-center gap-1.5 rounded-full border border-warm-300/60 bg-dusk-950/85 px-3 text-[11px] font-bold text-warm-100 shadow-lg backdrop-blur-md active:scale-95"
                  >
                    <Bike className="h-3.5 w-3.5 text-warm-300" />
                    <span>Parkir</span>
                  </button>
                </div>

                <button
                  type="button"
                  onTouchStart={(e) => {
                    e.stopPropagation();
                    triggerHaptic(10, hapticsEnabled);
                    setBrakePressed(true);
                    playerRuntime.touchInput.vehicleBrakeHeld = true;
                  }}
                  onTouchEnd={(e) => {
                    e.stopPropagation();
                    setBrakePressed(false);
                    playerRuntime.touchInput.vehicleBrakeHeld = false;
                  }}
                  onTouchCancel={(e) => {
                    e.stopPropagation();
                    setBrakePressed(false);
                    playerRuntime.touchInput.vehicleBrakeHeld = false;
                  }}
                  onMouseDown={() => {
                    setBrakePressed(true);
                    playerRuntime.touchInput.vehicleBrakeHeld = true;
                  }}
                  onMouseUp={() => {
                    setBrakePressed(false);
                    playerRuntime.touchInput.vehicleBrakeHeld = false;
                  }}
                  onMouseLeave={() => {
                    if (brakePressed) {
                      setBrakePressed(false);
                      playerRuntime.touchInput.vehicleBrakeHeld = false;
                    }
                  }}
                  className={`flex h-[56px] w-[58px] flex-col items-center justify-center rounded-2xl border-2 shadow-xl backdrop-blur-md transition active:scale-95 ${
                    brakePressed
                      ? 'border-rose-300 bg-rose-500/90 text-white'
                      : 'border-rose-300/45 bg-dusk-950/80 text-rose-200'
                  }`}
                  aria-label="Rem atau Mundur"
                >
                  <ArrowDown className="h-4 w-4" />
                  <span className="text-[9.5px] font-bold">REM</span>
                </button>
              </>
            )}

            {isFishing && (
              <button
                type="button"
                {...bindFastTap(reelFishingCatch)}
                className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold shadow-lg active:scale-95 ${
                  fishingBiteReady
                    ? 'border-emerald-300 bg-emerald-400 text-dusk-950 animate-pulse'
                    : 'border-sky-300/45 bg-dusk-950/80 text-sky-200'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{fishingBiteReady ? 'Tarik Kail!' : 'Tunggu...'}</span>
              </button>
            )}

            {isFlyingKite && (
              <button
                type="button"
                {...bindFastTap(() => dispatchVirtualKey('Space'))}
                className="flex items-center gap-1.5 rounded-full border border-amber-300/65 bg-amber-400 px-4 py-2 text-xs font-bold text-dusk-950 shadow-lg active:scale-95"
              >
                <Wind className="h-3.5 w-3.5" />
                <span>Tarik Layangan</span>
              </button>
            )}
          </div>

          {/* Tombol Aksi Utama Besar Kanan Bawah (68px): Pedal GAS saat berkendara, Berdiri, atau Interaksi */}
          {inVehicle ? (
            <button
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                triggerHaptic(10, hapticsEnabled);
                setGasPressed(true);
                playerRuntime.touchInput.vehicleGasHeld = true;
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                setGasPressed(false);
                playerRuntime.touchInput.vehicleGasHeld = false;
              }}
              onTouchCancel={(e) => {
                e.stopPropagation();
                setGasPressed(false);
                playerRuntime.touchInput.vehicleBrakeHeld = false;
                playerRuntime.touchInput.vehicleGasHeld = false;
              }}
              onMouseDown={() => {
                setGasPressed(true);
                playerRuntime.touchInput.vehicleGasHeld = true;
              }}
              onMouseUp={() => {
                setGasPressed(false);
                playerRuntime.touchInput.vehicleGasHeld = false;
              }}
              onMouseLeave={() => {
                if (gasPressed) {
                  setGasPressed(false);
                  playerRuntime.touchInput.vehicleGasHeld = false;
                }
              }}
              className={`flex h-[68px] w-[68px] flex-col items-center justify-center rounded-2xl border-2 shadow-2xl backdrop-blur-md transition active:scale-95 ${
                gasPressed
                  ? 'border-emerald-200 bg-emerald-400 text-dusk-950 ring-4 ring-emerald-300/35'
                  : 'border-emerald-300/65 bg-dusk-950/85 text-emerald-200'
              }`}
              aria-label={isRidingBicycle ? 'Kayuh Maju' : 'Tarik Gas Maju'}
            >
              <ArrowUp className="h-5 w-5" />
              <span className="mt-0.5 text-[10.5px] font-extrabold">
                {isRidingBicycle ? 'KAYUH' : 'GAS'}
              </span>
            </button>
          ) : inActivity ? (
            <button
              type="button"
              {...bindFastTap(() => dispatchVirtualKey('KeyE'))}
              className="flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full border-2 border-warm-300/75 bg-warm-400/90 text-dusk-950 shadow-2xl active:scale-95"
            >
              <LogOut className="h-5 w-5" />
              <span className="mt-0.5 text-[10px] font-bold">
                {isSitting ? 'Berdiri' : 'Selesai'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!interactPrompt}
              {...bindFastTap(() => {
                if (!interactPrompt) return;
                triggerHaptic(14, hapticsEnabled);
                playerRuntime.nearestInteractable?.onInteract();
              })}
              className={`flex h-[68px] w-[68px] flex-col items-center justify-center rounded-full border-2 shadow-2xl backdrop-blur-md transition active:scale-95 ${
                interactPrompt
                  ? 'border-warm-200 bg-warm-400/95 text-dusk-950 ring-4 ring-warm-300/30'
                  : 'border-warm-100/20 bg-dusk-950/55 text-warm-200/45'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              <span className="mt-0.5 text-[10px] font-bold">
                {resolveShortActionVerb(interactPrompt?.label)}
              </span>
            </button>
          )}
        </div>
      </div>
    </Portal>
  );
};
