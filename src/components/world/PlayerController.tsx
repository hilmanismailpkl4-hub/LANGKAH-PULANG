import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { musicEngine } from '../../audio/musicEngine';
import { sfxEngine } from '../../audio/sfxEngine';
import { spatialAmbientEngine } from '../../audio/spatialAmbientEngine';
import { CHARACTERS } from '../../data/characters';
import { DAMAR_OUTFIT_BY_ID } from '../../data/damarOutfits';
import { ROOFTOP_TELESCOPE_TARGETS } from '../../data/rooftopAndRtData';
import {
  CAMERA_WALL_COLLIDERS,
  ROOFTOP_COLLIDERS,
  getLocationAtPosition,
  getSurfaceAtPosition,
  isPositionIndoors,
  isPositionSheltered,
  resolvePlayerMovement,
} from '../../data/worldLocations';
import { playerRuntime, resetHeldTouchInputs } from '../../store/playerRuntime';
import { useGameStore } from '../../store/useGameStore';
import { detectIsMobileDevice, triggerHaptic } from '../../utils/mobileUtils';
import { HumanModel } from './HumanModel';

const NAMED_NPC_WAVE_REPLIES: Record<string, string> = {
  nadia: 'Nadia tersenyum hangat membalas lambaian tanganmu.',
  kira: 'Kira melompat melambai balik: "HALOOO AYAAAH!!"',
  bima: 'Bima mengangkat cangkir kopinya: "Mampir ngopi dulu sini, Mar!"',
  pak_hendra: 'Pak Hendra mengangguk sopan: "Sore, Damar. Jangan lupa jaga kesehatan ya."',
  pak_darman: 'Pak Darman melambai ramah dari balik tumpukan buku tuanya.',
  nenek_sari: 'Nenek Sari tersenyum teduh: "Mari, Nak Damar... angin danaunya sejuk ya."',
  mas_raka: 'Mas Raka membalas sapaanmu sambil menghela napas lega di tepi jembatan.',
  mas_bagas: 'Mas Bagas mengacungkan jempol: "Mantap, Mar! Kapan-kapan nge-jam gitar lagi!"',
  mbak_lilis: 'Mbak Lilis menyapa ceria: "Halo Mas Damar! Mampir kalau butuh minuman dingin ya!"',
  bu_wati: 'Bu Wati melambai hangat: "Sore yang teduh ya, Nak Damar! Salam buat Nadia & Kira!"',
  pak_slamet: 'Pak Slamet tersenyum ramah: "Monggo Mas Damar, wedang jahenya masih panas!"',
  bang_ari: 'Bang Ari memetik satu akor ceria: "Halo Mas Damar! Semangat terus ya!"',
  pak_budi: 'Pak Budi mengangguk hangat dari tepi Danau Senja.',
};

const CITIZEN_WAVE_BY_TIME: Record<'morning' | 'sunset' | 'rain_dusk' | 'night', string[]> = {
  morning: [
    'Warga sekitar tersenyum ramah: "Selamat pagi, Pak! Semangat hari ini!"',
    'Tetangga melambai balik: "Pagi, Mas! Udara paginya segar banget ya!"',
  ],
  sunset: [
    'Tetangga melambai balik: "Mari, Mas! Angin sorenya adem banget ya!"',
    'Warga membalas sapaanmu dengan senyum hangat khas sore hari.',
  ],
  rain_dusk: [
    'Pejalan kaki berpayung mengangguk hangat: "Hati-hati jalannya licin ya, Mas!"',
    'Warga tersenyum dari balik payung: "Sore, Pak! Teduh dulu kalau hujannya deras!"',
  ],
  night: [
    'Warga menyapa pelan: "Malam, Pak... selamat istirahat bersama keluarga ya."',
    'Tetangga mengangguk ramah: "Mari, Mas! Malam yang tenang ya."',
  ],
};

function resolveWaveGreeting(px: number, pz: number, timeOfDay: 'morning' | 'sunset' | 'rain_dusk' | 'night'): string {
  let nearestNpcId: string | null = null;
  let nearestNpcDist = 8.5;
  for (let i = 0; i < playerRuntime.npcColliders.length; i++) {
    const c = playerRuntime.npcColliders[i];
    const d = Math.hypot(c.x - px, c.z - pz);
    if (d < nearestNpcDist && NAMED_NPC_WAVE_REPLIES[c.id]) {
      nearestNpcDist = d;
      nearestNpcId = c.id;
    }
  }
  if (nearestNpcId) {
    return NAMED_NPC_WAVE_REPLIES[nearestNpcId];
  }

  for (let i = 0; i < playerRuntime.walkerColliders.length; i++) {
    const w = playerRuntime.walkerColliders[i];
    if (w && Math.hypot(w.x - px, w.z - pz) < 8.2) {
      const pool = CITIZEN_WAVE_BY_TIME[timeOfDay];
      return pool[i % pool.length];
    }
  }

  return 'Damar melambaikan tangan menyapa suasana sekitar.';
}

/**
 * Raymarch nol-alokasi untuk menahan jarak kamera tepat di depan tembok tinggi (> 2.0m)
 * baik saat berjalan kaki, mengendarai Skuter/Sepeda, maupun duduk memutar kamera 360° di dalam ruangan.
 */
function computeSafeCameraDistance(
  originX: number,
  originY: number,
  originZ: number,
  yaw: number,
  pitch: number,
  desiredDist: number,
  minDist = 1.25,
): number {
  const dirX = Math.sin(yaw) * Math.cos(pitch);
  const dirZ = Math.cos(yaw) * Math.cos(pitch);

  if (originY < 14) {
    const wallCount = CAMERA_WALL_COLLIDERS.length;
    for (let step = 0.78; step <= desiredDist; step += 0.24) {
      const tx = originX + dirX * step;
      const tz = originZ + dirZ * step;
      for (let wi = 0; wi < wallCount; wi++) {
        const b = CAMERA_WALL_COLLIDERS[wi];
        if (tx > b.minX - 0.18 && tx < b.maxX + 0.18 && tz > b.minZ - 0.18 && tz < b.maxZ + 0.18) {
          return Math.max(minDist, step - 0.24);
        }
      }
    }
    return desiredDist;
  }

  for (let step = 1.4; step <= desiredDist; step += 0.4) {
    const tx = originX + dirX * step;
    const tz = originZ + dirZ * step;
    for (let ri = 0; ri < ROOFTOP_COLLIDERS.length; ri++) {
      const b = ROOFTOP_COLLIDERS[ri];
      if (
        (b.id === 'rooftop_elevator_cabin' ||
          b.id === 'rooftop_hvac_unit' ||
          b.id === 'rooftop_vending_machine') &&
        tx > b.minX - 0.2 &&
        tx < b.maxX + 0.2 &&
        tz > b.minZ - 0.2 &&
        tz < b.maxZ + 0.2
      ) {
        return Math.max(1.55, step - 0.35);
      }
    }
  }
  return desiredDist;
}

function isGameplayControlAllowed(store: ReturnType<typeof useGameStore.getState>): boolean {
  return (
    store.screen === 'playing' &&
    !store.activeDialogue &&
    !store.isMapJournalOpen &&
    !store.isPauseOpen &&
    !store.isQuickGraphicsOpen &&
    !store.isPhotoMode &&
    !store.isPhoneOpen &&
    !store.isGuitarOpen &&
    !store.isCongklakOpen &&
    !store.isNadiaLetterOpen &&
    !store.isBagOpen &&
    !store.activeCulinarySpot &&
    !store.isWardrobeOpen &&
    !store.isLittleLibraryOpen &&
    !store.isBookStallOpen &&
    !store.isKitchenOpen &&
    !store.isPhotoAlbumOpen &&
    !store.isFridgeNotesOpen &&
    !store.isNewsstandOpen &&
    !store.isMailboxOpen &&
    !store.isRtBoardOpen &&
    !store.isTelescopeOpen
  );
}

export const PlayerController: React.FC = () => {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);

  const keysRef = useRef<Record<string, boolean>>({});
  const isDraggingRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const touchCamIdRef = useRef<number | null>(null);
  const lastTouchRef = useRef({ x: 0, y: 0 });
  const lastTouchTapMsRef = useRef(0);
  const pinchDistRef = useRef<number | null>(null);
  const zoomRef = useRef(5.2);
  const smoothCamDistRef = useRef(5.2);
  const velocityRef = useRef({ x: 0, z: 0 });
  const jumpYRef = useRef(0);
  const jumpVelRef = useRef(0);
  const strideTimerRef = useRef(0);
  const lastStepHalfRef = useRef(0);
  const locCheckTimerRef = useRef(0);

  const lookTargetVec = useRef(new THREE.Vector3());
  const camDesiredVec = useRef(new THREE.Vector3());
  const tmpVecRef = useRef(new THREE.Vector3());
  const wasSittingRef = useRef(false);
  const [isIndoorsState, setIsIndoorsState] = useState(true);

  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const umbrellaForcedOff = useGameStore((s) => s.umbrellaForcedOff);
  const isRidingScooter = useGameStore((s) => s.isRidingScooter);
  const isRidingBicycle = useGameStore((s) => s.isRidingBicycle);
  const isSitting = useGameStore((s) => s.isSitting);
  const heldDrink = useGameStore((s) => s.heldDrink);
  const damarOutfitId = useGameStore((s) => s.damarOutfitId);

  const damarProfile = useMemo(() => {
    const outfit = DAMAR_OUTFIT_BY_ID[damarOutfitId] ?? DAMAR_OUTFIT_BY_ID.office;
    return {
      ...CHARACTERS.damar,
      appearance: {
        ...CHARACTERS.damar.appearance,
        shirtColor: outfit.shirtColor,
        pantsColor: outfit.pantsColor,
        accentProp: outfit.accentProp,
      },
    };
  }, [damarOutfitId]);

  const umbrellaActive =
    timeOfDay === 'rain_dusk' &&
    !umbrellaForcedOff &&
    !isRidingScooter &&
    !isRidingBicycle &&
    !isSitting &&
    !isIndoorsState;
  const umbrellaActiveRef = useRef(umbrellaActive);
  umbrellaActiveRef.current = umbrellaActive;
  const hasDrinkRef = useRef(Boolean(heldDrink));
  hasDrinkRef.current = Boolean(heldDrink) && !isRidingScooter && !isRidingBicycle;

  useEffect(() => {
    const dom = gl.domElement;
    dom.style.touchAction = 'none';

    const standUpIfSitting = () => {
      const st = useGameStore.getState();
      if (st.isSitting && playerRuntime.sitState) {
        playerRuntime.position = [...playerRuntime.sitState.standPos];
        playerRuntime.sitState = null;
        if (st.isFamilyWalkActive) {
          playerRuntime.companions.snapPending = true;
        }
        st.setSitting(false);
        return true;
      }
      return false;
    };

    const dismountScooter = () => {
      const st = useGameStore.getState();
      if (!st.isRidingScooter) return;
      const sc = playerRuntime.scooter;
      sc.isRiding = false;
      sc.speed = 0;
      sc.roll = 0;
      sc.steer = 0;
      sc.isBraking = false;
      sfxEngine.setScooterEngine(false, 0);
      sfxEngine.play('switch');

      // Turunkan Damar di sisi kiri skuter secara aman (anti tembus tembok)
      const sideX = sc.pos[0] + Math.cos(sc.yaw) * 1.15;
      const sideZ = sc.pos[2] - Math.sin(sc.yaw) * 1.15;
      const safePos = resolvePlayerMovement(sc.pos[0], sc.pos[1], sc.pos[2], sideX, sideZ, false);
      playerRuntime.position = safePos;
      st.setRidingScooter(false);
      st.showToast('Motor skuter diparkir rapi.');
    };

    const dismountBicycle = () => {
      const st = useGameStore.getState();
      if (!st.isRidingBicycle) return;
      const bk = playerRuntime.bicycle;
      bk.isRiding = false;
      bk.speed = 0;
      bk.roll = 0;
      bk.steer = 0;
      sfxEngine.play('switch');

      const sideX = bk.pos[0] + Math.cos(bk.yaw) * 1.05;
      const sideZ = bk.pos[2] - Math.sin(bk.yaw) * 1.05;
      const safePos = resolvePlayerMovement(bk.pos[0], bk.pos[1], bk.pos[2], sideX, sideZ, false);
      playerRuntime.position = safePos;
      st.setRidingBicycle(false);
      st.showToast('Sepeda kota diparkir rapi dengan standar samping.');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const code = e.code;
      keysRef.current[code] = true;

      const state = useGameStore.getState();
      if (state.screen !== 'playing') return;

      // Tutup overlay dengan Escape
      if (code === 'Escape') {
        if (state.isCongklakOpen) {
          state.setCongklakOpen(false);
        } else if (state.isTelescopeOpen) {
          state.setTelescopeOpen(false);
        } else if (state.isRtBoardOpen) {
          state.setRtBoardOpen(false);
        } else if (state.isMailboxOpen) {
          state.setMailboxOpen(false);
        } else if (state.isNewsstandOpen) {
          state.setNewsstandOpen(false);
        } else if (state.isFridgeNotesOpen) {
          state.setFridgeNotesOpen(false);
        } else if (state.isPhotoAlbumOpen) {
          state.setPhotoAlbumOpen(false);
        } else if (state.isKitchenOpen) {
          state.setKitchenOpen(false);
        } else if (state.isBookStallOpen) {
          state.setBookStallOpen(false);
        } else if (state.isLittleLibraryOpen) {
          state.setLittleLibraryOpen(false);
        } else if (state.isWardrobeOpen) {
          state.setWardrobeOpen(false);
        } else if (state.activeCulinarySpot) {
          state.openCulinarySpot(null);
        } else if (state.isBagOpen) {
          state.setBagOpen(false);
        } else if (state.isNadiaLetterOpen) {
          state.setNadiaLetterOpen(false);
        } else if (state.isGuitarOpen) {
          state.setGuitarOpen(false);
        } else if (state.isPhoneOpen) {
          state.closePhone();
        } else if (state.isPhotoMode) {
          state.setPhotoMode(false);
        } else if (state.isZenMode) {
          state.setZenMode(false);
        } else if (state.isQuickGraphicsOpen) {
          state.setQuickGraphicsOpen(false);
        } else if (state.isMapJournalOpen) {
          state.closeMapJournal();
        } else if (state.isFishing) {
          state.setFishing(false);
          state.showToast('Joran pancing diletakkan kembali di tepi dermaga.');
        } else if (state.isFlyingKite) {
          state.setFlyingKite(false);
          state.showToast('Benang layang-layang digulung rapi kembali.');
        } else if (state.isSitting) {
          standUpIfSitting();
        } else if (!state.activeDialogue) {
          state.setPauseOpen(!state.isPauseOpen);
        }
        return;
      }

      // Kontrol cepat saat mengintip Teropong Rooftop ([A/D] atau [←/→] ganti landmark, [E] keluar)
      if (state.isTelescopeOpen) {
        const total = ROOFTOP_TELESCOPE_TARGETS.length;
        if (code === 'ArrowLeft' || code === 'KeyA') {
          e.preventDefault();
          state.setTelescopeTargetIdx((state.telescopeTargetIdx - 1 + total) % total);
        } else if (code === 'ArrowRight' || code === 'KeyD') {
          e.preventDefault();
          state.setTelescopeTargetIdx((state.telescopeTargetIdx + 1) % total);
        } else if (code === 'KeyE') {
          e.preventDefault();
          state.setTelescopeOpen(false);
        }
        return;
      }

      if (
        state.isCongklakOpen ||
        state.isGuitarOpen ||
        state.isNadiaLetterOpen ||
        state.activeCulinarySpot ||
        state.isWardrobeOpen ||
        state.isLittleLibraryOpen ||
        state.isBookStallOpen ||
        state.isKitchenOpen ||
        state.isPhotoAlbumOpen ||
        state.isFridgeNotesOpen ||
        state.isNewsstandOpen ||
        state.isMailboxOpen ||
        state.isRtBoardOpen
      )
        return;

      // Tas Selempang Damar [I]
      if (
        code === 'KeyI' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen &&
        !state.isPhotoMode &&
        !state.isPhoneOpen &&
        !state.isRidingScooter &&
        !state.isRidingBicycle
      ) {
        e.preventDefault();
        state.setBagOpen(!state.isBagOpen);
        return;
      }

      if (state.isBagOpen) return;

      // Saat mengendarai motor skuter
      if (state.isRidingScooter) {
        if (code === 'KeyE') {
          e.preventDefault();
          dismountScooter();
        } else if (code === 'Space') {
          e.preventDefault();
          sfxEngine.playScooterHorn();
        } else if (code === 'KeyM' || code === 'Tab') {
          e.preventDefault();
          state.toggleMapJournal('map');
        } else if (code === 'KeyP') {
          e.preventDefault();
          state.setPhotoMode(!state.isPhotoMode);
        } else if (code === 'KeyZ') {
          e.preventDefault();
          state.setZenMode(!state.isZenMode);
        } else if (code === 'KeyC') {
          e.preventDefault();
          playerRuntime.cameraYaw = playerRuntime.scooter.yaw + Math.PI;
          playerRuntime.cameraPitch = 0.28;
          sfxEngine.play('switch');
        }
        return;
      }

      // Saat mengayuh sepeda kota klasik
      if (state.isRidingBicycle) {
        if (code === 'KeyE') {
          e.preventDefault();
          dismountBicycle();
        } else if (code === 'Space') {
          e.preventDefault();
          sfxEngine.playBicycleBell();
        } else if (code === 'KeyM' || code === 'Tab') {
          e.preventDefault();
          state.toggleMapJournal('map');
        } else if (code === 'KeyP') {
          e.preventDefault();
          state.setPhotoMode(!state.isPhotoMode);
        } else if (code === 'KeyZ') {
          e.preventDefault();
          state.setZenMode(!state.isZenMode);
        } else if (code === 'KeyC') {
          e.preventDefault();
          playerRuntime.cameraYaw = playerRuntime.bicycle.yaw + Math.PI;
          playerRuntime.cameraPitch = 0.28;
          sfxEngine.play('switch');
        }
        return;
      }

      // Ponsel Damar [H]
      if (
        code === 'KeyH' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen &&
        !state.isPhotoMode
      ) {
        e.preventDefault();
        if (state.isPhoneOpen) {
          state.closePhone();
        } else {
          state.openPhone('home');
        }
        return;
      }

      // Mode Renungan Sinematik [Z]
      if (
        code === 'KeyZ' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen &&
        !state.isPhoneOpen &&
        !state.isPhotoMode
      ) {
        e.preventDefault();
        state.setZenMode(!state.isZenMode);
        return;
      }

      // Mode Foto [P]
      if (
        code === 'KeyP' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen &&
        !state.isPhoneOpen
      ) {
        e.preventDefault();
        sfxEngine.play('switch');
        state.setPhotoMode(!state.isPhotoMode);
        return;
      }

      if (state.isPhotoMode || state.isPhoneOpen) return;

      // Saat memancing santai di dermaga: [Spasi] tarik kail saat ada tarikan, [WASD / E] selesai
      if (state.isFishing) {
        if (code === 'Space') {
          e.preventDefault();
          state.reelFishingCatch();
        } else if (
          code === 'KeyE' ||
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown'
        ) {
          state.setFishing(false);
          state.showToast('Joran pancing diletakkan kembali di tepi dermaga.');
        }
        return;
      }

      // Saat menerbangkan layang-layang: [Spasi] tarik benang makin tinggi, [WASD / E] selesai
      if (state.isFlyingKite) {
        if (code === 'Space') {
          e.preventDefault();
          playerRuntime.kitePullBoost = Math.min(1.65, playerRuntime.kitePullBoost + 0.75);
          sfxEngine.play('interact');
        } else if (
          code === 'KeyE' ||
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown'
        ) {
          state.setFlyingKite(false);
          state.showToast('Benang layang-layang digulung rapi kembali.');
        }
        return;
      }

      if (state.isSitting) {
        if (
          code === 'KeyE' ||
          code === 'Space' ||
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown'
        ) {
          standUpIfSitting();
        }
        return;
      }

      if (
        code === 'Space' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        e.preventDefault();
        playerRuntime.touchInput.jumpQueued = true;
      } else if (
        code === 'KeyE' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        if (playerRuntime.nearestInteractable) {
          e.preventDefault();
          playerRuntime.nearestInteractable.onInteract();
        }
      } else if (
        code === 'KeyF' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        playerRuntime.damarWaveTimer = 1.65;
        sfxEngine.play('interact');
        triggerHaptic(10, state.settings.hapticsEnabled);
        const [wx, , wz] = playerRuntime.position;
        state.showToast(resolveWaveGreeting(wx, wz, state.timeOfDay));
      } else if (
        code === 'KeyU' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        if (state.timeOfDay === 'rain_dusk') {
          state.toggleUmbrella();
        } else {
          state.showToast('Langit sedang tidak hujan. Ubah cuaca ke Hujan di HP [H] → Kota untuk memakai payung!');
        }
      } else if (
        code === 'KeyG' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        e.preventDefault();
        state.toggleFamilyWalk();
      } else if (
        code === 'KeyT' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        if (state.isFamilyWalkActive) {
          e.preventDefault();
          state.triggerCasualFamilyChat();
        }
      } else if (
        (code === 'Tab' || code === 'KeyM') &&
        !state.activeDialogue &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        e.preventDefault();
        state.toggleMapJournal(code === 'KeyM' ? 'map' : 'quests');
      } else if (code === 'KeyJ' && !state.activeDialogue && !state.isPauseOpen && !state.isQuickGraphicsOpen) {
        e.preventDefault();
        state.toggleMapJournal('journal');
      } else if (
        code === 'KeyQ' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        e.preventDefault();
        const next = !playerRuntime.touchInput.autoWalk;
        playerRuntime.touchInput.autoWalk = next;
        sfxEngine.play('switch');
        state.showToast(
          next
            ? 'Jalan Otomatis AKTIF [Q] — arahkan kamera untuk melangkah santai (tekan S/Q untuk berhenti).'
            : 'Jalan Otomatis dimatikan.',
        );
      } else if (
        code === 'KeyC' &&
        !state.activeDialogue &&
        !state.isMapJournalOpen &&
        !state.isPauseOpen &&
        !state.isQuickGraphicsOpen
      ) {
        e.preventDefault();
        playerRuntime.cameraYaw = playerRuntime.rotationY + Math.PI;
        playerRuntime.cameraPitch = 0.28;
        sfxEngine.play('switch');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const isCameraBlockedByModal = () => {
      const state = useGameStore.getState();
      return (
        state.screen !== 'playing' ||
        Boolean(state.activeDialogue) ||
        state.isMapJournalOpen ||
        state.isPauseOpen ||
        state.isQuickGraphicsOpen ||
        state.isPhoneOpen ||
        state.isBagOpen ||
        state.isNadiaLetterOpen ||
        state.isCongklakOpen ||
        state.isGuitarOpen ||
        Boolean(state.activeCulinarySpot) ||
        state.isWardrobeOpen ||
        state.isLittleLibraryOpen ||
        state.isBookStallOpen ||
        state.isKitchenOpen ||
        state.isPhotoAlbumOpen ||
        state.isFridgeNotesOpen ||
        state.isNewsstandOpen ||
        state.isMailboxOpen ||
        state.isRtBoardOpen ||
        state.isTelescopeOpen
      );
    };

    const onMouseDown = (e: MouseEvent) => {
      if (isCameraBlockedByModal()) return;
      isDraggingRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => {
      isDraggingRef.current = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isCameraBlockedByModal()) return;
      const state = useGameStore.getState();

      const sens = 0.0042 * state.settings.mouseSensitivity;
      if (document.pointerLockElement === dom) {
        playerRuntime.cameraYaw -= e.movementX * sens;
        playerRuntime.cameraPitch = THREE.MathUtils.clamp(
          playerRuntime.cameraPitch + e.movementY * sens * 0.8,
          0.06,
          0.95,
        );
      } else if (isDraggingRef.current) {
        const dx = e.clientX - lastMouseRef.current.x;
        const dy = e.clientY - lastMouseRef.current.y;
        lastMouseRef.current = { x: e.clientX, y: e.clientY };
        playerRuntime.cameraYaw -= dx * sens * 1.15;
        playerRuntime.cameraPitch = THREE.MathUtils.clamp(
          playerRuntime.cameraPitch + dy * sens * 0.9,
          0.06,
          0.95,
        );
      }
    };

    const onDoubleClick = () => {
      const state = useGameStore.getState();
      if (isCameraBlockedByModal() || state.isPhotoMode) return;
      if (!document.pointerLockElement && dom.requestPointerLock) {
        dom.requestPointerLock();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (isCameraBlockedByModal()) return;
      zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + e.deltaY * 0.0038, 2.8, 12.0);
    };

    const onBlur = () => {
      keysRef.current = {};
      isDraggingRef.current = false;
      touchCamIdRef.current = null;
      pinchDistRef.current = null;
      resetHeldTouchInputs();
    };

    const isCameraBlockedForTouch = isCameraBlockedByModal;

    const onTouchStart = (e: TouchEvent) => {
      if (isCameraBlockedForTouch()) return;
      // Gunakan e.targetTouches (hanya jari yang menyentuh kanvas 3D, BUKAN jari di Joystick kiri!)
      // sehingga pemain bisa menggerakkan Joystick kiri sekaligus menggeser arah kamera dengan jari kanan!
      if (e.targetTouches.length >= 2) {
        const a = e.targetTouches[0];
        const b = e.targetTouches[1];
        pinchDistRef.current = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        touchCamIdRef.current = null;
        return;
      }
      if (touchCamIdRef.current === null && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        const nowTap = performance.now();
        if (nowTap - lastTouchTapMsRef.current < 270 && t.clientX > window.innerWidth * 0.36) {
          const stNow = useGameStore.getState();
          const baseYaw = stNow.isRidingScooter
            ? playerRuntime.scooter.yaw
            : stNow.isRidingBicycle
              ? playerRuntime.bicycle.yaw
              : playerRuntime.rotationY;
          playerRuntime.cameraYaw = baseYaw + Math.PI;
          playerRuntime.cameraPitch = 0.28;
          lastTouchTapMsRef.current = 0;
        } else {
          lastTouchTapMsRef.current = nowTap;
        }
        touchCamIdRef.current = t.identifier;
        lastTouchRef.current = { x: t.clientX, y: t.clientY };
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (isCameraBlockedForTouch()) return;
      // Cubit dua jari di atas kanvas 3D untuk zoom kamera halus
      if (e.targetTouches.length >= 2 && pinchDistRef.current !== null) {
        e.preventDefault();
        const a = e.targetTouches[0];
        const b = e.targetTouches[1];
        const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        const delta = pinchDistRef.current - dist;
        pinchDistRef.current = dist;
        zoomRef.current = THREE.MathUtils.clamp(zoomRef.current + delta * 0.015, 2.8, 12.0);
        return;
      }
      if (touchCamIdRef.current === null && e.targetTouches.length === 1) {
        const t = e.targetTouches[0];
        touchCamIdRef.current = t.identifier;
        lastTouchRef.current = { x: t.clientX, y: t.clientY };
      }
      if (touchCamIdRef.current === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === touchCamIdRef.current) {
          e.preventDefault();
          const dx = t.clientX - lastTouchRef.current.x;
          const dy = t.clientY - lastTouchRef.current.y;
          lastTouchRef.current = { x: t.clientX, y: t.clientY };
          const sens = 0.0058 * useGameStore.getState().settings.mouseSensitivity;
          playerRuntime.cameraYaw -= dx * sens;
          playerRuntime.cameraPitch = THREE.MathUtils.clamp(
            playerRuntime.cameraPitch + dy * sens * 0.85,
            0.06,
            0.95,
          );
          break;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.targetTouches.length < 2) {
        pinchDistRef.current = null;
      }
      if (touchCamIdRef.current !== null) {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchCamIdRef.current) {
            touchCamIdRef.current = null;
            break;
          }
        }
      }
      // Jika satu jari diangkat setelah cubit 2 jari, jari kanvas yang tersisa langsung lanjut memutar kamera
      if (touchCamIdRef.current === null && e.targetTouches.length === 1) {
        const rem = e.targetTouches[0];
        touchCamIdRef.current = rem.identifier;
        lastTouchRef.current = { x: rem.clientX, y: rem.clientY };
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('blur', onBlur);
    dom.addEventListener('mousedown', onMouseDown);
    dom.addEventListener('dblclick', onDoubleClick);
    dom.addEventListener('wheel', onWheel, { passive: true });
    dom.addEventListener('touchstart', onTouchStart, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: false });
    dom.addEventListener('touchend', onTouchEnd, { passive: true });
    dom.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      sfxEngine.setScooterEngine(false, 0);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('blur', onBlur);
      dom.removeEventListener('mousedown', onMouseDown);
      dom.removeEventListener('dblclick', onDoubleClick);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchstart', onTouchStart);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
      dom.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [gl]);

  useFrame((stateClock, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = stateClock.clock.getElapsedTime();
    const store = useGameStore.getState();

    if (playerRuntime.teleportPending) {
      playerRuntime.position = [...playerRuntime.teleportPending.pos];
      if (typeof playerRuntime.teleportPending.rot === 'number') {
        playerRuntime.rotationY = playerRuntime.teleportPending.rot;
      }
      velocityRef.current = { x: 0, z: 0 };
      jumpYRef.current = 0;
      jumpVelRef.current = 0;
      playerRuntime.teleportPending = null;
    }

    if (playerRuntime.damarWaveTimer > 0) {
      playerRuntime.damarWaveTimer = Math.max(0, playerRuntime.damarWaveTimer - dt);
    }

    if (store.screen === 'title') {
      const orbit = t * 0.1;
      camera.position.set(Math.sin(orbit) * 46 - 12, 16 + Math.sin(orbit * 0.65) * 3.5, Math.cos(orbit) * 46 + 4);
      camera.lookAt(-18, 4.5, 4);
      return;
    }

    const pCam = camera as THREE.PerspectiveCamera;
    // === 0. MODE TEROPONG KOIN ROOFTOP (OPTICAL ZOOM 8× KE 4 LANDMARK KOTA) ===
    if (store.isTelescopeOpen) {
      const target =
        ROOFTOP_TELESCOPE_TARGETS[store.telescopeTargetIdx % ROOFTOP_TELESCOPE_TARGETS.length] ??
        ROOFTOP_TELESCOPE_TARGETS[0];
      camDesiredVec.current.set(34.4, 23.62, -21.45);
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 8));
      tmpVecRef.current.set(
        target.lookAt[0] + Math.sin(t * 0.4) * 0.35,
        target.lookAt[1] + Math.cos(t * 0.35) * 0.18,
        target.lookAt[2],
      );
      lookTargetVec.current.lerp(tmpVecRef.current, Math.min(1, dt * 4.5));
      camera.lookAt(lookTargetVec.current);

      if (Math.abs(pCam.fov - 17.5) > 0.05) {
        pCam.fov = THREE.MathUtils.lerp(pCam.fov, 17.5, Math.min(1, dt * 6));
        pCam.updateProjectionMatrix();
      }
      return;
    }
    const baseFov = detectIsMobileDevice() ? 58 : 52;
    if (Math.abs(pCam.fov - baseFov) > 0.06) {
      pCam.fov = THREE.MathUtils.lerp(pCam.fov, baseFov, Math.min(1, dt * 8));
      if (Math.abs(pCam.fov - baseFov) <= 0.08) pCam.fov = baseFov;
      pCam.updateProjectionMatrix();
    }

    // === 1. MODE MENGENDARAI MOTOR SKUTER DAMAR ===
    if (store.isRidingScooter && playerRuntime.scooter.isRiding) {
      const sc = playerRuntime.scooter;
      const keys = keysRef.current;
      const canDrive = isGameplayControlAllowed(store);

      const touch = playerRuntime.touchInput;
      const stickCornerCruise =
        !touch.vehicleBrakeHeld && sc.speed > 1.4 && Math.abs(touch.moveX) > 0.52 && touch.moveZ <= 0.08;
      const gas =
        canDrive &&
        (keys['KeyW'] ||
          keys['ArrowUp'] ||
          touch.vehicleGasHeld ||
          (!touch.vehicleBrakeHeld && touch.moveZ < -0.18))
          ? 1
          : canDrive && stickCornerCruise
            ? 0.72
            : 0;
      const brake =
        canDrive &&
        (keys['KeyS'] ||
          keys['ArrowDown'] ||
          touch.vehicleBrakeHeld ||
          (!touch.vehicleGasHeld && touch.moveZ > 0.22))
          ? 1
          : 0;
      const kbSteer = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
      const steerIn = canDrive
        ? THREE.MathUtils.clamp(kbSteer - touch.moveX, -1, 1)
        : 0;

      sc.isBraking = brake > 0;
      sc.steer = THREE.MathUtils.lerp(sc.steer, steerIn, dt * 8);

      const maxForward = 12.2;
      const maxReverse = -3.2;
      if (gas > 0) {
        sc.speed = Math.min(maxForward, sc.speed + 9.2 * gas * dt);
      } else if (brake > 0) {
        if (sc.speed > 0.2) {
          sc.speed = Math.max(0, sc.speed - 15.5 * dt);
        } else {
          sc.speed = Math.max(maxReverse, sc.speed - 5.0 * dt);
        }
      } else {
        // Deselerasi alami
        sc.speed *= Math.max(0, 1 - 2.6 * dt);
        if (Math.abs(sc.speed) < 0.08) sc.speed = 0;
      }

      if (Math.abs(sc.speed) > 0.15) {
        const turnSign = sc.speed >= 0 ? 1 : -1;
        const turnSpeed = Math.min(1, Math.abs(sc.speed) / 4.0) * 2.15;
        sc.yaw += sc.steer * turnSpeed * turnSign * dt;
      }
      sc.roll = -sc.steer * Math.min(0.24, Math.abs(sc.speed) * 0.025);

      const dx = Math.sin(sc.yaw) * sc.speed * dt;
      const dz = Math.cos(sc.yaw) * sc.speed * dt;
      const [nx, ny, nz] = resolvePlayerMovement(
        sc.pos[0],
        sc.pos[1],
        sc.pos[2],
        sc.pos[0] + dx,
        sc.pos[2] + dz,
        true,
      );

      // Jika menabrak objek solid, kurangi kecepatan seketika agar terasa padat & realistis
      const actualMove = Math.hypot(nx - sc.pos[0], nz - sc.pos[2]);
      const expectedMove = Math.abs(sc.speed * dt);
      if (expectedMove > 0.02 && actualMove < expectedMove * 0.35) {
        sc.speed *= 0.2;
      }

      sc.pos = [nx, ny + 0.04, nz];
      sc.wheelAngle += (sc.speed * dt) / 0.26;
      playerRuntime.position = [nx, ny + 0.04, nz];
      playerRuntime.rotationY = sc.yaw;
      playerRuntime.moveSpeed = Math.abs(sc.speed);

      sfxEngine.setScooterEngine(canDrive, Math.abs(sc.speed) / maxForward);

      // Posisi Damar duduk gagah di atas jok skuter
      if (groupRef.current) {
        const seatBackX = nx - Math.sin(sc.yaw) * 0.28;
        const seatBackZ = nz - Math.cos(sc.yaw) * 0.28;
        groupRef.current.position.set(seatBackX, ny + 0.28, seatBackZ);
        groupRef.current.rotation.y = sc.yaw;
        groupRef.current.rotation.z = sc.roll * 0.65;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = -1.1;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -1.1;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -1.12;
        leftArmRef.current.rotation.z = 0.08;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -1.12;
        rightArmRef.current.rotation.z = -0.08;
      }
      if (torsoRef.current) torsoRef.current.rotation.x = 0.14;
      if (headRef.current) headRef.current.rotation.y = sc.steer * 0.32;

      // Kamera mengikuti lembut di belakang skuter hanya jika pemain tidak sedang menggeser kamera
      const userRotatingScooterCam =
        isDraggingRef.current || touchCamIdRef.current !== null || document.pointerLockElement === gl.domElement;
      if (!userRotatingScooterCam && Math.abs(sc.speed) > 1.2) {
        const targetCamYaw = sc.yaw + Math.PI;
        let diff = targetCamYaw - playerRuntime.cameraYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRuntime.cameraYaw += diff * Math.min(1, dt * 2.6);
      }

      const rawDist = Math.max(5.8, zoomRef.current + 1.0);
      const pitch = Math.max(0.18, playerRuntime.cameraPitch);
      const yaw = playerRuntime.cameraYaw;
      const safeDist = computeSafeCameraDistance(nx, ny, nz, yaw, pitch, rawDist, 1.85);
      const scDistRate = safeDist < smoothCamDistRef.current ? 16.0 : 5.5;
      smoothCamDistRef.current = THREE.MathUtils.lerp(
        smoothCamDistRef.current,
        safeDist,
        Math.min(1, dt * scDistRate),
      );
      const dist = smoothCamDistRef.current;
      camDesiredVec.current.set(
        nx + Math.sin(yaw) * Math.cos(pitch) * dist,
        ny + Math.sin(pitch) * dist + 2.15,
        nz + Math.cos(yaw) * Math.cos(pitch) * dist,
      );
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 8));
      lookTargetVec.current.set(nx, ny + 1.45, nz);
      camera.lookAt(lookTargetVec.current);

      locCheckTimerRef.current += dt;
      if (locCheckTimerRef.current > 0.25) {
        locCheckTimerRef.current = 0;
        musicEngine.setSheltered(isPositionSheltered(nx, ny, nz));
        const loc = getLocationAtPosition(playerRuntime.position);
        if (loc.id !== store.currentLocation) {
          store.setCurrentLocation(loc.id);
          musicEngine.setContext(loc.musicMood, store.timeOfDay);
        }
        spatialAmbientEngine.updateSpatialMix(
          playerRuntime.position,
          playerRuntime.trainZ,
          store.timeOfDay,
          store.screen === 'playing' && !store.isPauseOpen,
        );
        if (store.customWaypoint) {
          const [wx, , wz] = store.customWaypoint.position;
          if (Math.hypot(nx - wx, nz - wz) < 6.0) {
            sfxEngine.play('chime');
            store.showToast(`Tiba di tujuan penanda: ${store.customWaypoint.label}`);
            store.setCustomWaypoint(null);
          }
        }
      }
      return;
    }

    if (groupRef.current) {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0, dt * 10);
    }

    // === 1B. MODE MENGAYUH SEPEDA KOTA KLASIK (ANIMASI KAYUH KAKI & BEL KRING-KRING) ===
    if (store.isRidingBicycle && playerRuntime.bicycle.isRiding) {
      const bk = playerRuntime.bicycle;
      const keys = keysRef.current;
      const canRide = isGameplayControlAllowed(store);

      const touch = playerRuntime.touchInput;
      const bikeCornerCruise =
        !touch.vehicleBrakeHeld && bk.speed > 1.2 && Math.abs(touch.moveX) > 0.52 && touch.moveZ <= 0.08;
      const pedalFwd =
        canRide &&
        (keys['KeyW'] ||
          keys['ArrowUp'] ||
          touch.vehicleGasHeld ||
          (!touch.vehicleBrakeHeld && touch.moveZ < -0.18))
          ? 1
          : canRide && bikeCornerCruise
            ? 0.72
            : 0;
      const brakeRev =
        canRide &&
        (keys['KeyS'] ||
          keys['ArrowDown'] ||
          touch.vehicleBrakeHeld ||
          (!touch.vehicleGasHeld && touch.moveZ > 0.22))
          ? 1
          : 0;
      const kbSteer = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
      const steerIn = canRide
        ? THREE.MathUtils.clamp(kbSteer - touch.moveX, -1, 1)
        : 0;

      bk.steer = THREE.MathUtils.lerp(bk.steer, steerIn, dt * 9);

      const maxForward = 8.4;
      const maxReverse = -2.0;
      if (pedalFwd > 0) {
        bk.speed = Math.min(maxForward, bk.speed + 6.8 * pedalFwd * dt);
      } else if (brakeRev > 0) {
        if (bk.speed > 0.2) {
          bk.speed = Math.max(0, bk.speed - 12.0 * dt);
        } else {
          bk.speed = Math.max(maxReverse, bk.speed - 3.6 * dt);
        }
      } else {
        // Meluncur halus (coasting) saat berhenti mengayuh
        bk.speed *= Math.max(0, 1 - 1.9 * dt);
        if (Math.abs(bk.speed) < 0.06) bk.speed = 0;
      }

      if (Math.abs(bk.speed) > 0.12) {
        const turnSign = bk.speed >= 0 ? 1 : -1;
        const turnSpeed = Math.min(1, Math.abs(bk.speed) / 3.0) * 2.45;
        bk.yaw += bk.steer * turnSpeed * turnSign * dt;
      }
      bk.roll = -bk.steer * Math.min(0.28, Math.abs(bk.speed) * 0.032);

      const dx = Math.sin(bk.yaw) * bk.speed * dt;
      const dz = Math.cos(bk.yaw) * bk.speed * dt;
      const [nx, ny, nz] = resolvePlayerMovement(
        bk.pos[0],
        bk.pos[1],
        bk.pos[2],
        bk.pos[0] + dx,
        bk.pos[2] + dz,
        true,
      );

      const actualMove = Math.hypot(nx - bk.pos[0], nz - bk.pos[2]);
      const expectedMove = Math.abs(bk.speed * dt);
      if (expectedMove > 0.02 && actualMove < expectedMove * 0.35) {
        bk.speed *= 0.2;
      }

      bk.pos = [nx, ny + 0.02, nz];
      bk.wheelAngle += (bk.speed * dt) / 0.34;
      if (pedalFwd > 0 || Math.abs(bk.speed) > 0.4) {
        bk.pedalAngle += (pedalFwd > 0 ? Math.max(3.6, bk.speed * 1.15) : bk.speed * 0.5) * dt;
      }

      playerRuntime.position = [nx, ny + 0.02, nz];
      playerRuntime.rotationY = bk.yaw;
      playerRuntime.moveSpeed = Math.abs(bk.speed);

      // Posisi Damar duduk & mengayuh kaki bergantian di atas sadel sepeda!
      if (groupRef.current) {
        const seatBackX = nx - Math.sin(bk.yaw) * 0.22;
        const seatBackZ = nz - Math.cos(bk.yaw) * 0.22;
        const pedalBob = Math.abs(Math.sin(bk.pedalAngle)) * 0.025;
        groupRef.current.position.set(seatBackX, ny + 0.36 + pedalBob, seatBackZ);
        groupRef.current.rotation.y = bk.yaw;
        groupRef.current.rotation.z = bk.roll * 0.72;
      }
      const legCycle = Math.sin(bk.pedalAngle) * (Math.abs(bk.speed) > 0.2 ? 0.46 : 0.06);
      if (leftLegRef.current) leftLegRef.current.rotation.x = -0.82 + legCycle;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -0.82 - legCycle;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -1.16;
        leftArmRef.current.rotation.z = 0.06;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -1.16;
        rightArmRef.current.rotation.z = -0.06;
      }
      if (torsoRef.current) torsoRef.current.rotation.x = 0.2;
      if (headRef.current) {
        headRef.current.rotation.x = 0;
        headRef.current.rotation.y = bk.steer * 0.35;
      }

      const userRotatingBikeCam =
        isDraggingRef.current || touchCamIdRef.current !== null || document.pointerLockElement === gl.domElement;
      if (!userRotatingBikeCam && Math.abs(bk.speed) > 1.0) {
        const targetCamYaw = bk.yaw + Math.PI;
        let diff = targetCamYaw - playerRuntime.cameraYaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRuntime.cameraYaw += diff * Math.min(1, dt * 2.8);
      }

      const rawBikeDist = Math.max(5.2, zoomRef.current + 0.6);
      const pitch = Math.max(0.18, playerRuntime.cameraPitch);
      const yaw = playerRuntime.cameraYaw;
      const safeBikeDist = computeSafeCameraDistance(nx, ny, nz, yaw, pitch, rawBikeDist, 1.75);
      const bkDistRate = safeBikeDist < smoothCamDistRef.current ? 16.0 : 5.5;
      smoothCamDistRef.current = THREE.MathUtils.lerp(
        smoothCamDistRef.current,
        safeBikeDist,
        Math.min(1, dt * bkDistRate),
      );
      const dist = smoothCamDistRef.current;
      camDesiredVec.current.set(
        nx + Math.sin(yaw) * Math.cos(pitch) * dist,
        ny + Math.sin(pitch) * dist + 2.05,
        nz + Math.cos(yaw) * Math.cos(pitch) * dist,
      );
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 8));
      lookTargetVec.current.set(nx, ny + 1.48, nz);
      camera.lookAt(lookTargetVec.current);

      locCheckTimerRef.current += dt;
      if (locCheckTimerRef.current > 0.25) {
        locCheckTimerRef.current = 0;
        musicEngine.setSheltered(isPositionSheltered(nx, ny, nz));
        const loc = getLocationAtPosition(playerRuntime.position);
        if (loc.id !== store.currentLocation) {
          store.setCurrentLocation(loc.id);
          musicEngine.setContext(loc.musicMood, store.timeOfDay);
        }
        spatialAmbientEngine.updateSpatialMix(
          playerRuntime.position,
          playerRuntime.trainZ,
          store.timeOfDay,
          store.screen === 'playing' && !store.isPauseOpen,
        );
        if (store.customWaypoint) {
          const [wx, , wz] = store.customWaypoint.position;
          if (Math.hypot(nx - wx, nz - wz) < 5.5) {
            sfxEngine.play('chime');
            store.showToast(`Tiba di tujuan penanda: ${store.customWaypoint.label}`);
            store.setCustomWaypoint(null);
          }
        }
      }
      return;
    }

    // === 2. MODE DUDUK REFLEKTIF DI BANGKU / MEJA KOPI (BISA PUTAR KAMERA 360° & ZOOM HALUS!) ===
    if (store.isSitting && playerRuntime.sitState) {
      const sit = playerRuntime.sitState;
      jumpYRef.current = 0;
      jumpVelRef.current = 0;
      if (!wasSittingRef.current) {
        wasSittingRef.current = true;
        const initDx = sit.seatPos[0] - sit.lookAt[0];
        const initDz = sit.seatPos[2] - sit.lookAt[2];
        playerRuntime.cameraYaw = Math.atan2(initDx, initDz) + 0.38;
        playerRuntime.cameraPitch = 0.28;
      }
      playerRuntime.position = [...sit.seatPos];
      playerRuntime.rotationY = sit.seatYaw;
      if (groupRef.current) {
        groupRef.current.position.set(sit.seatPos[0], sit.seatPos[1] - 0.18, sit.seatPos[2]);
        groupRef.current.rotation.y = sit.seatYaw;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = -1.35;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -1.35;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.35;
      if (rightArmRef.current) rightArmRef.current.rotation.x = sit.holdingCoffee ? -0.82 : -0.35;

      const rawSitDist = THREE.MathUtils.clamp(zoomRef.current * 0.72, 2.35, 6.2);
      const sitPitch = THREE.MathUtils.clamp(playerRuntime.cameraPitch, 0.12, 0.78);
      const sitYaw = playerRuntime.cameraYaw;
      const safeSitDist = computeSafeCameraDistance(
        sit.seatPos[0],
        sit.seatPos[1],
        sit.seatPos[2],
        sitYaw,
        sitPitch,
        rawSitDist,
        1.2,
      );
      const sitDistRate = safeSitDist < smoothCamDistRef.current ? 16.0 : 5.5;
      smoothCamDistRef.current = THREE.MathUtils.lerp(
        smoothCamDistRef.current,
        safeSitDist,
        Math.min(1, dt * sitDistRate),
      );
      const sitDist = smoothCamDistRef.current;
      camDesiredVec.current.set(
        sit.seatPos[0] + Math.sin(sitYaw) * Math.cos(sitPitch) * sitDist,
        sit.seatPos[1] + Math.sin(sitPitch) * sitDist + 1.35,
        sit.seatPos[2] + Math.cos(sitYaw) * Math.cos(sitPitch) * sitDist,
      );
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 6.5));
      tmpVecRef.current.set(sit.seatPos[0], sit.seatPos[1] + 1.18, sit.seatPos[2]);
      lookTargetVec.current.lerp(tmpVecRef.current, Math.min(1, dt * 5.5));
      camera.lookAt(lookTargetVec.current);

      locCheckTimerRef.current += dt;
      if (locCheckTimerRef.current > 0.3) {
        locCheckTimerRef.current = 0;
        const shelteredSit = isPositionSheltered(sit.seatPos[0], sit.seatPos[1], sit.seatPos[2]);
        setIsIndoorsState((prev) => (prev === shelteredSit ? prev : shelteredSit));
        musicEngine.setSheltered(shelteredSit);
        spatialAmbientEngine.updateSpatialMix(
          sit.seatPos,
          playerRuntime.trainZ,
          store.timeOfDay,
          store.screen === 'playing' && !store.isPauseOpen,
        );
      }
      return;
    }
    wasSittingRef.current = false;

    // === 2B. MODE MENERBANGKAN LAYANG-LAYANG DI LANGIT TAMAN ===
    if (store.isFlyingKite) {
      jumpYRef.current = 0;
      jumpVelRef.current = 0;
      const [px, py, pz] = playerRuntime.position;
      const faceKiteYaw = Math.atan2(-7.8, -6.5);
      playerRuntime.rotationY = faceKiteYaw;
      if (groupRef.current) {
        groupRef.current.position.set(px, py + Math.sin(t * 2.2) * 0.015, pz);
        groupRef.current.rotation.y = faceKiteYaw;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.08, dt * 8);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.08, dt * 8);
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -1.85 - playerRuntime.kitePullBoost * 0.28 + Math.sin(t * 3.0) * 0.08,
          dt * 8,
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0.12, dt * 8);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.95, dt * 8);
      }
      if (headRef.current) {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, -0.42, dt * 6);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, Math.sin(t * 0.85) * 0.15, dt * 5);
      }

      if (!store.isPhotoMode) {
        // Sudut kamera rendah menengadah agar Damar, keluarga & layang-layang terlihat megah di langit!
        camDesiredVec.current.set(px + 4.2, py + 1.95, pz + 4.6);
        camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 3.2));
        tmpVecRef.current.set(px - 3.8, py + 4.4 + playerRuntime.kitePullBoost * 1.4, pz - 3.2);
        lookTargetVec.current.lerp(tmpVecRef.current, Math.min(1, dt * 3.2));
        camera.lookAt(lookTargetVec.current);
      } else {
        const pitch = playerRuntime.cameraPitch;
        const yaw = playerRuntime.cameraYaw;
        const dist = zoomRef.current;
        camDesiredVec.current.set(
          px + Math.sin(yaw) * Math.cos(pitch) * dist,
          py + Math.sin(pitch) * dist + 1.8,
          pz + Math.cos(yaw) * Math.cos(pitch) * dist,
        );
        camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 8));
        lookTargetVec.current.set(px - 2.0, py + 2.8, pz - 1.5);
        camera.lookAt(lookTargetVec.current);
      }
      return;
    }

    // === 2C. MODE MEMANCING SANTAI DI UJUNG DERMAGA DANAU SENJA ===
    if (store.isFishing) {
      jumpYRef.current = 0;
      jumpVelRef.current = 0;
      const fishPos: [number, number, number] = [-76.2, 0.12, -29.2];
      playerRuntime.position = fishPos;
      const faceLakeYaw = Math.atan2(-2.6, -4.2);
      playerRuntime.rotationY = faceLakeYaw;
      if (groupRef.current) {
        groupRef.current.position.set(fishPos[0], fishPos[1] + Math.sin(t * 1.9) * 0.012, fishPos[2]);
        groupRef.current.rotation.y = faceLakeYaw;
      }
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0.06, dt * 8);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -0.06, dt * 8);
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
          rightArmRef.current.rotation.x,
          -1.08 - playerRuntime.fishingTugAnim * 0.65,
          dt * 10,
        );
        rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0.08, dt * 8);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, -0.65, dt * 8);
      }
      if (headRef.current) {
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, 0.12, dt * 6);
        headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, 0, dt * 6);
      }

      if (!store.isPhotoMode) {
        camDesiredVec.current.set(-73.4, 2.35, -26.4);
        camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 3.5));
        tmpVecRef.current.set(-78.0, 0.55, -32.2);
        lookTargetVec.current.lerp(tmpVecRef.current, Math.min(1, dt * 3.5));
        camera.lookAt(lookTargetVec.current);
      } else {
        const pitch = playerRuntime.cameraPitch;
        const yaw = playerRuntime.cameraYaw;
        const dist = zoomRef.current;
        camDesiredVec.current.set(
          fishPos[0] + Math.sin(yaw) * Math.cos(pitch) * dist,
          fishPos[1] + Math.sin(pitch) * dist + 1.75,
          fishPos[2] + Math.cos(yaw) * Math.cos(pitch) * dist,
        );
        camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 8));
        lookTargetVec.current.set(fishPos[0] - 0.8, fishPos[1] + 1.2, fishPos[2] - 1.2);
        camera.lookAt(lookTargetVec.current);
      }
      return;
    }

    // === 3. MODE JALAN KAKI NORMAL ===
    const canControl = isGameplayControlAllowed(store);

    let moveX = 0;
    let moveZ = 0;
    const keys = keysRef.current;
    const touch = playerRuntime.touchInput;

    if (canControl) {
      if (keys['KeyS'] || keys['ArrowDown'] || keys['KeyW'] || keys['ArrowUp']) {
        if (keys['KeyS'] || keys['ArrowDown']) {
          touch.autoWalk = false;
        }
      }
      if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
      moveX += touch.moveX;
      moveZ += touch.moveZ;
      if (touch.autoWalk && Math.abs(moveZ) < 0.15) {
        moveZ -= 0.92;
      }
    } else if (touch.autoWalk) {
      touch.autoWalk = false;
    }

    const inputMag = Math.hypot(moveX, moveZ);
    const hasInput = inputMag > 0.08;
    const isRunning =
      hasInput &&
      (Boolean(keys['ShiftLeft'] || keys['ShiftRight']) ||
        touch.sprint ||
        Math.hypot(touch.moveX, touch.moveZ) > 0.86);

    let desiredVx = 0;
    let desiredVz = 0;
    if (hasInput) {
      const len = Math.hypot(moveX, moveZ);
      const nx = moveX / len;
      const nz = moveZ / len;
      const yaw = playerRuntime.cameraYaw;
      const forwardX = -Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      const maxSpd = isRunning ? 8.0 : 4.5;
      desiredVx = (forwardX * -nz + rightX * nx) * maxSpd;
      desiredVz = (forwardZ * -nz + rightZ * nx) * maxSpd;

      // Auto-follow kamera lembut saat belok dengan satu tangan (nonaktif otomatis bila pemain sedang memutar kamera)
      const userRotatingWalkCam =
        isDraggingRef.current || touchCamIdRef.current !== null || document.pointerLockElement === gl.domElement;
      if (store.settings.cameraAutoFollow && !userRotatingWalkCam && Math.abs(nx) > 0.22 && nz <= 0.15) {
        playerRuntime.cameraYaw -= nx * dt * 1.15;
      }
    }

    const blend = Math.min(1, dt * (hasInput ? 11 : 14));
    velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, desiredVx, blend);
    velocityRef.current.z = THREE.MathUtils.lerp(velocityRef.current.z, desiredVz, blend);

    const speedMag = Math.hypot(velocityRef.current.x, velocityRef.current.z);
    const isMoving = speedMag > 0.25;
    playerRuntime.isMoving = isMoving;
    playerRuntime.isRunning = isRunning && isMoving;
    playerRuntime.moveSpeed = speedMag;

    const [curX, curY, curZ] = playerRuntime.position;
    const [rx, ry, rz] = resolvePlayerMovement(
      curX,
      curY,
      curZ,
      curX + velocityRef.current.x * dt,
      curZ + velocityRef.current.z * dt,
      false,
    );
    playerRuntime.position = [rx, ry, rz];

    // === FISIKA LOMPAT DAMAR ([Spasi] / Tombol Lompat HP) ===
    const wantJump = canControl && (Boolean(keys['Space']) || touch.jumpQueued);
    touch.jumpQueued = false;
    if (wantJump && jumpYRef.current <= 0.001) {
      jumpVelRef.current = 5.35;
      jumpYRef.current = 0.02;
      const surfTakeoff = getSurfaceAtPosition(rx, ry, rz);
      sfxEngine.playFootstep(surfTakeoff, true);
    }
    const wasAirborne = jumpYRef.current > 0.001;
    if (wasAirborne || jumpVelRef.current > 0) {
      jumpYRef.current += jumpVelRef.current * dt;
      jumpVelRef.current -= 15.2 * dt;
      if (jumpYRef.current <= 0) {
        jumpYRef.current = 0;
        jumpVelRef.current = 0;
        const surfLand = getSurfaceAtPosition(rx, ry, rz);
        sfxEngine.playFootstep(surfLand, true);
      }
    }
    const isAirborne = jumpYRef.current > 0.02;

    if (isMoving) {
      const targetRot = Math.atan2(velocityRef.current.x, velocityRef.current.z);
      let diff = targetRot - playerRuntime.rotationY;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRuntime.rotationY += diff * Math.min(1, dt * 11);

      if (!isAirborne) {
        const freq = isRunning ? 10.2 : 7.0;
        strideTimerRef.current += dt * freq * Math.min(1.2, speedMag / 4.2);
        const halfCycle = Math.floor(strideTimerRef.current / Math.PI);
        if (halfCycle !== lastStepHalfRef.current) {
          lastStepHalfRef.current = halfCycle;
          const surf = getSurfaceAtPosition(rx, ry, rz);
          sfxEngine.playFootstep(surf, isRunning);
          store.incrementStepCount();
        }
      }
    } else {
      strideTimerRef.current = 0;
      if (store.isPhotoMode && (playerRuntime.photoPose === 'face_cam' || playerRuntime.photoPose === 'wave')) {
        const faceCamYaw = Math.atan2(camera.position.x - rx, camera.position.z - rz);
        let diff = faceCamYaw - playerRuntime.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRuntime.rotationY += diff * Math.min(1, dt * 8);
      } else if (store.activeDialogue && playerRuntime.activeSpeakerPos) {
        const sp = playerRuntime.activeSpeakerPos;
        const faceYaw = Math.atan2(sp[0] - rx, sp[2] - rz);
        let diff = faceYaw - playerRuntime.rotationY;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        playerRuntime.rotationY += diff * Math.min(1, dt * 7);
      }
    }

    if (groupRef.current) {
      const [px, py, pz] = playerRuntime.position;
      const bob = isAirborne
        ? jumpYRef.current
        : isMoving
          ? Math.abs(Math.sin(strideTimerRef.current)) * 0.055
          : Math.sin(t * 2.0) * 0.012;
      groupRef.current.position.set(px, py + bob, pz);
      groupRef.current.rotation.y = playerRuntime.rotationY;

      const swing = isMoving ? Math.sin(strideTimerRef.current) * Math.min(0.65, speedMag * 0.085) : 0;
      const targetLeftLeg = isAirborne ? -0.54 : swing;
      const targetRightLeg = isAirborne ? 0.34 : -swing;
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, targetLeftLeg, dt * 14);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, targetRightLeg, dt * 14);

      if (torsoRef.current) {
        const lean = isAirborne ? 0.08 : isMoving ? (isRunning ? 0.12 : 0.045) : 0;
        torsoRef.current.rotation.x = THREE.MathUtils.lerp(torsoRef.current.rotation.x, lean, dt * 8);
      }

      if (leftArmRef.current && rightArmRef.current) {
        const damarSpeaking =
          store.activeDialogue &&
          store.activeNodeId &&
          store.activeDialogue.nodes[store.activeNodeId]?.speaker === 'damar';

        const holdingUmb = umbrellaActiveRef.current;
        const holdingDrk = hasDrinkRef.current;
        const isPhotoWave = store.isPhotoMode && playerRuntime.photoPose === 'wave';
        if (playerRuntime.damarWaveTimer > 0 || isPhotoWave) {
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -2.38, dt * 10);
          rightArmRef.current.rotation.z = Math.sin(t * (isPhotoWave ? 7.5 : 11)) * 0.28 + 0.34;
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
            leftArmRef.current.rotation.x,
            holdingUmb ? -1.28 : -swing * 0.6,
            dt * 10,
          );
          leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, holdingUmb ? -0.06 : 0, dt * 10);
        } else if (damarSpeaking) {
          rightArmRef.current.rotation.x = holdingDrk ? -0.9 : -0.45 + Math.sin(t * 4.4) * 0.22;
          rightArmRef.current.rotation.z = holdingDrk ? 0.05 : 0.1;
          leftArmRef.current.rotation.x = holdingUmb ? -1.28 : -0.25 + Math.cos(t * 3.8) * 0.16;
          leftArmRef.current.rotation.z = holdingUmb ? -0.06 : 0;
        } else {
          leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
            leftArmRef.current.rotation.x,
            holdingUmb ? -1.28 + Math.sin(t * 2.2) * 0.025 : -swing * 0.72,
            dt * 12,
          );
          rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
            rightArmRef.current.rotation.x,
            holdingDrk ? -0.92 + Math.sin(t * 2.5) * 0.03 : swing * 0.72,
            dt * 12,
          );
          leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, holdingUmb ? -0.06 : 0, dt * 10);
          rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, holdingDrk ? 0.06 : 0, dt * 10);
        }
      }

      if (headRef.current) {
        const photoSkyPitch = store.isPhotoMode && playerRuntime.photoPose === 'sky_gaze' ? -0.28 : 0;
        headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, photoSkyPitch, dt * 7);
        const focusPos =
          store.isPhotoMode && (playerRuntime.photoPose === 'face_cam' || playerRuntime.photoPose === 'wave')
            ? ([camera.position.x, camera.position.y, camera.position.z] as [number, number, number])
            : store.activeDialogue && playerRuntime.activeSpeakerPos
              ? playerRuntime.activeSpeakerPos
              : playerRuntime.nearestInteractable?.position ?? null;
        if (focusPos) {
          const ang = Math.atan2(focusPos[0] - px, focusPos[2] - pz);
          let rel = ang - playerRuntime.rotationY;
          while (rel > Math.PI) rel -= Math.PI * 2;
          while (rel < -Math.PI) rel += Math.PI * 2;
          headRef.current.rotation.y = THREE.MathUtils.lerp(
            headRef.current.rotation.y,
            THREE.MathUtils.clamp(rel, -0.68, 0.68),
            dt * 7,
          );
        } else {
          const subtleScan = !isMoving ? Math.sin(t * 0.6) * 0.14 : 0;
          headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, subtleScan, dt * 4);
        }
      }
    }

    const [px, py, pz] = playerRuntime.position;

    if (store.activeDialogue && playerRuntime.activeSpeakerPos) {
      const [sx, sy, sz] = playerRuntime.activeSpeakerPos;
      const midX = (px + sx) * 0.5;
      const midY = Math.max(py, sy) + 1.45;
      const midZ = (pz + sz) * 0.5;
      const dx = sx - px;
      const dz = sz - pz;
      const dist = Math.max(0.8, Math.hypot(dx, dz));
      const sideX = -dz / dist;
      const sideZ = dx / dist;
      const baseBackX = px - (dx / dist) * 1.9;
      const baseBackZ = pz - (dz / dist) * 1.9;

      const candAX = baseBackX + sideX * 1.85;
      const candAZ = baseBackZ + sideZ * 1.85;
      const candBX = baseBackX - sideX * 1.85;
      const candBZ = baseBackZ - sideZ * 1.85;

      let camX = candAX;
      let camZ = candAZ;

      // Cegah kamera dialog menembus tembok ruangan (otomatis pindah bahu ke sisi ruang yang lega atau maju halus)
      if (py < 14) {
        const wallCount = CAMERA_WALL_COLLIDERS.length;
        const measureClearFrac = (txGoal: number, tzGoal: number): number => {
          for (let s = 1; s <= 10; s++) {
            const frac = s / 10;
            const tx = midX + (txGoal - midX) * frac;
            const tz = midZ + (tzGoal - midZ) * frac;
            for (let wi = 0; wi < wallCount; wi++) {
              const b = CAMERA_WALL_COLLIDERS[wi];
              if (tx > b.minX - 0.22 && tx < b.maxX + 0.22 && tz > b.minZ - 0.22 && tz < b.maxZ + 0.22) {
                return Math.max(0.32, (s - 1) / 10);
              }
            }
          }
          return 1.0;
        };

        const clearA = measureClearFrac(candAX, candAZ);
        const clearB = measureClearFrac(candBX, candBZ);
        if (clearB > clearA + 0.12) {
          camX = midX + (candBX - midX) * clearB;
          camZ = midZ + (candBZ - midZ) * clearB;
        } else {
          camX = midX + (candAX - midX) * clearA;
          camZ = midZ + (candAZ - midZ) * clearA;
        }
      }

      const camY = py + 1.95;

      camDesiredVec.current.set(camX, camY, camZ);
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 4.5));
      tmpVecRef.current.set(midX, midY, midZ);
      lookTargetVec.current.lerp(tmpVecRef.current, Math.min(1, dt * 5.5));
      camera.lookAt(lookTargetVec.current);
    } else {
      const isIndoors = isPositionIndoors(px, py, pz);
      let desiredDist = isIndoors ? Math.min(zoomRef.current, 3.25) : zoomRef.current;

      const pitch = playerRuntime.cameraPitch;
      const yaw = playerRuntime.cameraYaw;
      desiredDist = computeSafeCameraDistance(px, py, pz, yaw, pitch, desiredDist, 1.25);

      // Interpolasi mulus jarak kamera (cepat saat mendekat ke tembok, lembut saat kembali terbuka — bebas kaget!)
      const distRate = desiredDist < smoothCamDistRef.current ? 16.0 : 5.5;
      smoothCamDistRef.current = THREE.MathUtils.lerp(
        smoothCamDistRef.current,
        desiredDist,
        Math.min(1, dt * distRate),
      );
      const finalDist = smoothCamDistRef.current;

      const camOffsetX = Math.sin(yaw) * Math.cos(pitch) * finalDist;
      const camOffsetY = Math.sin(pitch) * finalDist + 1.75;
      const camOffsetZ = Math.cos(yaw) * Math.cos(pitch) * finalDist;

      camDesiredVec.current.set(px + camOffsetX, py + jumpYRef.current * 0.45 + camOffsetY, pz + camOffsetZ);
      camera.position.lerp(camDesiredVec.current, Math.min(1, dt * 10));

      lookTargetVec.current.set(px, py + jumpYRef.current * 0.55 + 1.48, pz);
      camera.lookAt(lookTargetVec.current);
    }

    locCheckTimerRef.current += dt;
    if (locCheckTimerRef.current > 0.25) {
      locCheckTimerRef.current = 0;
      const nowSheltered = isPositionSheltered(px, py, pz);
      setIsIndoorsState((prev) => (prev === nowSheltered ? prev : nowSheltered));
      musicEngine.setSheltered(nowSheltered);

      const loc = getLocationAtPosition(playerRuntime.position);
      if (loc.id !== store.currentLocation) {
        store.setCurrentLocation(loc.id);
        musicEngine.setContext(loc.musicMood, store.timeOfDay);
      }
      spatialAmbientEngine.updateSpatialMix(
        playerRuntime.position,
        playerRuntime.trainZ,
        store.timeOfDay,
        store.screen === 'playing' && !store.isPauseOpen,
      );
      if (store.customWaypoint) {
        const [wx, , wz] = store.customWaypoint.position;
        if (Math.hypot(px - wx, pz - wz) < 5.0) {
          sfxEngine.play('chime');
          store.showToast(`Tiba di tujuan penanda: ${store.customWaypoint.label}`);
          store.setCustomWaypoint(null);
        }
      }
    }
  });

  return (
    <group ref={groupRef} position={[-19.5, 0.08, 67.5]}>
      <HumanModel
        profile={damarProfile}
        leftLegRef={leftLegRef}
        rightLegRef={rightLegRef}
        leftArmRef={leftArmRef}
        rightArmRef={rightArmRef}
        headRef={headRef}
        torsoRef={torsoRef}
        holdingUmbrella={umbrellaActive}
        holdingDrink={!isRidingScooter && !isRidingBicycle ? (heldDrink?.type ?? null) : null}
      />
    </group>
  );
};
