import React, { useEffect } from 'react';
import { resumeAudioFromBackground, suspendAudioForBackground } from './audio/audioContext';
import { voiceManager } from './audio/voiceManager';
import { BookStallModal } from './components/ui/BookStallModal';
import { ChapterTransition } from './components/ui/ChapterTransition';
import { CongklakMinigameModal } from './components/ui/CongklakMinigameModal';
import { CulinaryModal } from './components/ui/CulinaryModal';
import { DialogueOverlay } from './components/ui/DialogueOverlay';
import { EndingScreen } from './components/ui/EndingScreen';
import { FamilyPhotoAlbumModal } from './components/ui/FamilyPhotoAlbumModal';
import { FpsOverlay } from './components/ui/FpsOverlay';
import { FridgeNotesModal } from './components/ui/FridgeNotesModal';
import { GameHUD } from './components/ui/GameHUD';
import { GraphicsSettingsModal } from './components/ui/GraphicsSettingsModal';
import { GuitarMinigameModal } from './components/ui/GuitarMinigameModal';
import { HomeKitchenModal } from './components/ui/HomeKitchenModal';
import { InventoryBagModal } from './components/ui/InventoryBagModal';
import { LittleLibraryModal } from './components/ui/LittleLibraryModal';
import { LoadingScreenOverlay } from './components/ui/LoadingScreenOverlay';
import { MailboxModal } from './components/ui/MailboxModal';
import { MapJournalModal } from './components/ui/MapJournalModal';
import { MobileLandscapeOverlay } from './components/ui/MobileLandscapeOverlay';
import { MobileTouchControls } from './components/ui/MobileTouchControls';
import { NadiaLetterModal } from './components/ui/NadiaLetterModal';
import { NewsstandModal } from './components/ui/NewsstandModal';
import { PauseSettingsModal } from './components/ui/PauseSettingsModal';
import { PhoneNotification } from './components/ui/PhoneNotification';
import { PhotoModeOverlay } from './components/ui/PhotoModeOverlay';
import { RtBoardModal } from './components/ui/RtBoardModal';
import { SafeBoundary } from './components/ui/SafeBoundary';
import { SmartphoneModal } from './components/ui/SmartphoneModal';
import { TelescopeOverlay } from './components/ui/TelescopeOverlay';
import { TitleScreen } from './components/ui/TitleScreen';
import { WardrobeModal } from './components/ui/WardrobeModal';
import { ZenCinemaOverlay } from './components/ui/ZenCinemaOverlay';
import { GameCanvas } from './components/world/GameCanvas';
import { resetHeldTouchInputs } from './store/playerRuntime';
import { useGameStore } from './store/useGameStore';

export function App() {
  const initApp = useGameStore((s) => s.initApp);
  const tickPlayTime = useGameStore((s) => s.tickPlayTime);
  const saveCurrentGame = useGameStore((s) => s.saveCurrentGame);
  const screen = useGameStore((s) => s.screen);

  useEffect(() => {
    void initApp();
  }, [initApp]);

  // 1. Penghitung durasi bermain & auto-save senyap berkala setiap 45 detik
  useEffect(() => {
    const playTimer = window.setInterval(() => {
      tickPlayTime();
    }, 1000);

    const autoSaveTimer = window.setInterval(() => {
      const state = useGameStore.getState();
      if (state.screen === 'playing' && state.activeSlotId) {
        void saveCurrentGame(true);
      }
    }, 45000);

    return () => {
      window.clearInterval(playTimer);
      window.clearInterval(autoSaveTimer);
    };
  }, [tickPlayTime, saveCurrentGame]);

  // 2. Siklus Hidup Aplikasi Play Store / Mobile: Auto-save instan, reset input sentuh & jeda audio bersih saat pindah aplikasi / layar mati
  useEffect(() => {
    const handleVisibility = () => {
      const st = useGameStore.getState();
      if (document.visibilityState === 'hidden') {
        resetHeldTouchInputs();
        voiceManager.stop();
        suspendAudioForBackground();
        if (st.screen === 'playing' && st.activeSlotId) {
          void st.saveCurrentGame(true);
        }
      } else if (document.visibilityState === 'visible') {
        resumeAudioFromBackground();
      }
    };
    const handleBlur = () => {
      resetHeldTouchInputs();
    };
    const handlePageHide = () => {
      resetHeldTouchInputs();
      const st = useGameStore.getState();
      if (st.screen === 'playing' && st.activeSlotId) {
        void st.saveCurrentGame(true);
      }
    };
    // Cegah menu konteks bawaan browser Android muncul saat jempol menahan pedal GAS/REM atau Joystick > 500ms
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      e.preventDefault();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    window.addEventListener('contextmenu', handleContextMenu);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  // 3. Penjaga Tombol Back Android (Hardware / Swipe Back): tutup modal aktif, lewati kartu bab, atau jaga layar Ending tanpa keluar paksa!
  useEffect(() => {
    if (screen !== 'playing' && screen !== 'chapter_transition' && screen !== 'ending') return;
    window.history.pushState({ lpBackGuard: true }, '');

    const onPopState = () => {
      const st = useGameStore.getState();
      if (st.screen === 'playing') {
        st.closeTopOverlayOrPause();
        window.history.pushState({ lpBackGuard: true }, '');
      } else if (st.screen === 'chapter_transition') {
        st.finishChapterTransition();
        window.history.pushState({ lpBackGuard: true }, '');
      } else if (st.screen === 'ending') {
        if (st.isNadiaLetterOpen) {
          st.setNadiaLetterOpen(false);
        } else if (st.isGuitarOpen) {
          st.setGuitarOpen(false);
        }
        window.history.pushState({ lpBackGuard: true }, '');
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [screen]);

  // 4. Screen WakeLock: cegah layar HP meredup/terkunci di tengah adegan cerita emosional
  useEffect(() => {
    if (screen === 'title') return;
    let sentinel: { release?: () => Promise<void> } | null = null;
    let cancelled = false;

    const acquireWakeLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release?: () => Promise<void> }> };
        };
        if (nav.wakeLock && document.visibilityState === 'visible' && !cancelled) {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        // WakeLock opsional bila dibatasi hemat baterai sistem
      }
    };

    void acquireWakeLock();
    const onReacquire = () => {
      if (document.visibilityState === 'visible') void acquireWakeLock();
    };
    document.addEventListener('visibilitychange', onReacquire);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onReacquire);
      sentinel?.release?.().catch(() => {});
    };
  }, [screen]);

  return (
    <main className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-dusk-950">
      {/* Dunia Kota 3D Modern (dilindungi SafeBoundary anti-layar-hitam) */}
      <SafeBoundary label="GameCanvas" mode="world">
        <GameCanvas />
      </SafeBoundary>

      {/* Seluruh UI dirender lewat React Portal dengan pengaman terisolasi agar satu modal tidak pernah menjatuhkan layar */}
      <SafeBoundary label="TitleScreen" mode="silent">
        <TitleScreen />
      </SafeBoundary>
      <SafeBoundary label="GameHUD" mode="silent">
        <GameHUD />
      </SafeBoundary>
      <SafeBoundary label="FpsAndTouch" mode="silent">
        <FpsOverlay />
        <MobileTouchControls />
        <MobileLandscapeOverlay />
      </SafeBoundary>
      <SafeBoundary label="SecondaryModals" mode="silent">
        <ZenCinemaOverlay />
        <PhotoModeOverlay />
        <SmartphoneModal />
        <GuitarMinigameModal />
        <CongklakMinigameModal />
        <NadiaLetterModal />
        <CulinaryModal />
        <HomeKitchenModal />
        <FamilyPhotoAlbumModal />
        <FridgeNotesModal />
        <WardrobeModal />
        <LittleLibraryModal />
        <BookStallModal />
        <NewsstandModal />
        <MailboxModal />
        <RtBoardModal />
        <TelescopeOverlay />
        <InventoryBagModal />
        <PhoneNotification />
      </SafeBoundary>
      <SafeBoundary label="DialogueOverlay" mode="screen">
        <DialogueOverlay />
      </SafeBoundary>
      <SafeBoundary label="MapAndSettings" mode="silent">
        <MapJournalModal />
        <PauseSettingsModal />
        <GraphicsSettingsModal />
      </SafeBoundary>
      <SafeBoundary label="ChapterTransition" mode="screen">
        <ChapterTransition />
      </SafeBoundary>
      <SafeBoundary label="EndingScreen" mode="screen">
        <EndingScreen />
      </SafeBoundary>
      <SafeBoundary label="LoadingScreenOverlay" mode="silent">
        <LoadingScreenOverlay />
      </SafeBoundary>
    </main>
  );
}

export default App;
