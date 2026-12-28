import { create } from 'zustand';
import { musicEngine } from '../audio/musicEngine';
import { sfxEngine } from '../audio/sfxEngine';
import { spatialAmbientEngine } from '../audio/spatialAmbientEngine';
import { voiceManager } from '../audio/voiceManager';
import { ALL_DIALOGUES } from '../data/dialogues';
import { EASTER_EGGS } from '../data/easterEggs';
import {
  CULINARY_MENU_ITEMS,
  CULINARY_SPOTS,
  CulinarySpotId,
  HeldDrinkVisual,
} from '../data/culinaryMenu';
import {
  DAMAR_OUTFIT_BY_ID,
  DamarOutfitId,
  KIRA_OUTFIT_BY_ID,
  KiraOutfitId,
  NADIA_OUTFIT_BY_ID,
  NadiaOutfitId,
} from '../data/damarOutfits';
import { LAKE_CATCHES, LakeCatchDef } from '../data/lakeAndBooks';
import { HOME_KITCHEN_RECIPES } from '../data/homeKitchenRecipes';
import { PhotoFilterId, PhotoFrameId } from '../data/photoFilters';
import { evaluateEnding } from '../data/endings';
import { EPILOGUE_MORNING_META } from '../data/epilogueMorning';
import {
  CASUAL_FAMILY_BANTERS,
  EVENT_FAMILY_BANTERS,
  FamilyBanterLine,
} from '../data/familyWalkBanter';
import { RADIO_STATIONS } from '../data/phoneContent';
import {
  getLocationAtPosition,
  isPositionIndoors,
  OJEK_HUB_DROPOFFS,
  resolvePlayerMovement,
} from '../data/worldLocations';
import {
  createFreshSaveSlot,
  deleteSlotData,
  GRAPHICS_PRESETS,
  loadGlobalUnlockedEndings,
  loadLocalSettings,
  loadLocalSlots,
  recordGlobalUnlockedEnding,
  saveLocalSettings,
  saveSlotData,
  syncAndLoadAllSlots,
} from '../services/saveManager';
import {
  ChapterNumber,
  CustomWaypoint,
  DialogueChoice,
  DialogueEffect,
  DialogueScript,
  EmotionMetrics,
  EndingId,
  FridgeNote,
  FridgeNoteColor,
  GameSettings,
  GraphicsQuality,
  JournalEntry,
  LocationId,
  PhoneMessage,
  PlayerNote,
  PlayerPhoto,
  RadioStationId,
  SaveSlotData,
  ScreenMode,
  SideQuestProgress,
  TimeOfDay,
} from '../types/game';
import { playerRuntime, resetCompanionsToHome, resetScooterToHome, setRuntimePosition } from './playerRuntime';
import { triggerHaptic } from '../utils/mobileUtils';

export interface DialogueLogEntry {
  id: string;
  speakerName: string;
  accentColor: string;
  text: string;
  isChoice?: boolean;
}

interface ToastNotice {
  id: number;
  text: string;
}

export interface ActiveFamilyBanter {
  id: number;
  speaker: 'nadia' | 'kira' | 'damar';
  text: string;
}

export type LoadingOverlayMode = 'boot' | 'login' | 'register' | 'enter_world';

export interface LoadingOverlayState {
  visible: boolean;
  mode: LoadingOverlayMode;
  title: string;
  subtitle: string;
  stageLabel: string;
  progress: number;
  userEmail?: string;
}

interface GameStoreState {
  screen: ScreenMode;
  transitionChapter: ChapterNumber;
  isTransitionPreview: boolean;
  slots: Record<string, SaveSlotData>;
  activeSlotId: string | null;
  journalName: string;
  playTimeSeconds: number;

  // Story & World State
  chapter: ChapterNumber;
  timeOfDay: TimeOfDay;
  mainStepId: string;
  currentLocation: LocationId;
  emotions: EmotionMetrics;
  flags: string[];
  sideQuests: Record<string, SideQuestProgress>;
  discoveredEasterEggs: string[];
  journalEntries: JournalEntry[];
  unlockedEndings: EndingId[];
  activeEnding: EndingId | null;

  // Dialogue & UI Overlays
  activeDialogue: DialogueScript | null;
  activeNodeId: string | null;
  dialogueHistory: DialogueLogEntry[];
  closeTopOverlayOrPause: () => boolean;
  isMapJournalOpen: boolean;
  mapJournalTab: 'map' | 'quests' | 'journal';
  isPauseOpen: boolean;
  interactPrompt: { label: string; sublabel?: string } | null;
  phoneMessage: PhoneMessage | null;
  toast: ToastNotice | null;
  cloudUserEmail: string | null;
  lastSaveStatus: string | null;
  loadingOverlay: LoadingOverlayState;

  // Settings & Bonus Features
  settings: GameSettings;
  isQuickGraphicsOpen: boolean;
  titlePreviewTime: TimeOfDay;
  customWaypoint: CustomWaypoint | null;
  isPhotoMode: boolean;
  isZenMode: boolean;
  autoTimeCycle: boolean;
  photoFilter: PhotoFilterId;
  photoFrame: PhotoFrameId;
  isSitting: boolean;
  isFlyingKite: boolean;
  isFishing: boolean;
  fishingBiteReady: boolean;
  lastFishCatch: LakeCatchDef | null;
  isLittleLibraryOpen: boolean;
  isBookStallOpen: boolean;
  isKitchenOpen: boolean;
  isPhotoAlbumOpen: boolean;
  isFridgeNotesOpen: boolean;
  isNewsstandOpen: boolean;
  isMailboxOpen: boolean;
  isTelescopeOpen: boolean;
  telescopeTargetIdx: number;
  isRtBoardOpen: boolean;
  isCongklakOpen: boolean;
  readMailIds: string[];
  gardenWatered: boolean;
  vinylPlaying: boolean;
  vinylTrackIdx: number;
  kiraToyTrainOn: boolean;
  workLaptopClosed: boolean;
  fridgeNotes: FridgeNote[];
  homeStoveLit: boolean;
  isRidingScooter: boolean;
  isRidingBicycle: boolean;
  isGuitarOpen: boolean;
  isNadiaLetterOpen: boolean;
  isEpilogueMode: boolean;
  epilogueCompleted: boolean;
  isBagOpen: boolean;
  umbrellaForcedOff: boolean;
  isFamilyWalkActive: boolean;
  familyBanter: ActiveFamilyBanter | null;
  activeCulinarySpot: CulinarySpotId | null;
  heldDrink: { type: HeldDrinkVisual; isHot: boolean; label: string } | null;
  isWardrobeOpen: boolean;
  damarOutfitId: DamarOutfitId;
  nadiaOutfitId: NadiaOutfitId;
  kiraOutfitId: KiraOutfitId;
  livingRoomTvChannel: 0 | 1 | 2 | 3;
  melatiProjectorReel: 0 | 1 | 2 | 3;
  melatiProjectorManualOn: boolean;
  kiraBalloonColor: string | null;
  rainbowActiveUntil: number;
  catFed: boolean;
  paperBoatsLaunched: number;

  // Smartphone Interaktif Damar ([H])
  isPhoneOpen: boolean;
  phoneApp: 'home' | 'chat' | 'calls' | 'gallery' | 'radio' | 'notes' | 'weather';
  phoneThreadId: string | null;
  repliedPhonePrompts: Record<string, string>;
  readPhoneThreads: string[];
  playerNotes: PlayerNote[];
  playerPhotos: PlayerPhoto[];
  radioStation: RadioStationId;
  radioPaused: boolean;
  stepCount: number;

  // Actions
  initApp: () => Promise<void>;
  showLoadingOverlay: (partial: Partial<LoadingOverlayState>) => void;
  updateLoadingOverlay: (partial: Partial<LoadingOverlayState>) => void;
  hideLoadingOverlay: () => void;
  setQuickGraphicsOpen: (open: boolean) => void;
  setTitlePreviewTime: (time: TimeOfDay) => void;
  applyGraphicsPreset: (quality: GraphicsQuality) => void;
  setCustomWaypoint: (wp: CustomWaypoint | null) => void;
  setPhotoMode: (active: boolean) => void;
  setZenMode: (active: boolean) => void;
  toggleAutoTimeCycle: () => void;
  quickCycleTimeOfDay: () => void;
  setPhotoFilter: (filter: PhotoFilterId) => void;
  setPhotoFrame: (frame: PhotoFrameId) => void;
  setSitting: (sitting: boolean) => void;
  setFlyingKite: (flying: boolean) => void;
  setFishing: (fishing: boolean) => void;
  setFishingBiteReady: (ready: boolean) => void;
  reelFishingCatch: () => void;
  setLittleLibraryOpen: (open: boolean) => void;
  setBookStallOpen: (open: boolean) => void;
  setKitchenOpen: (open: boolean) => void;
  setPhotoAlbumOpen: (open: boolean) => void;
  setFridgeNotesOpen: (open: boolean) => void;
  setNewsstandOpen: (open: boolean) => void;
  setMailboxOpen: (open: boolean) => void;
  setTelescopeOpen: (open: boolean) => void;
  setTelescopeTargetIdx: (idx: number) => void;
  setRtBoardOpen: (open: boolean) => void;
  setCongklakOpen: (open: boolean) => void;
  markMailRead: (mailId: string) => void;
  waterHomeGarden: () => void;
  cycleNadaLamaVinyl: () => void;
  toggleKiraToyTrain: () => void;
  toggleWorkLaptop: () => void;
  addFridgeNote: (text: string, color: FridgeNoteColor) => void;
  deleteFridgeNote: (id: string) => void;
  cookHomeRecipe: (recipeId: string) => void;
  cycleKitchenRadio: () => void;
  setRidingScooter: (riding: boolean) => void;
  setRidingBicycle: (riding: boolean) => void;
  setGuitarOpen: (open: boolean) => void;
  setNadiaLetterOpen: (open: boolean) => void;
  startPlayableEpilogue: () => void;
  exitEpilogueToEnding: () => void;
  setBagOpen: (open: boolean) => void;
  toggleUmbrella: () => void;
  setFreeTimeOfDay: (time: TimeOfDay) => void;
  toggleFamilyWalk: () => void;
  playFamilyBanter: (lines: FamilyBanterLine[], voiceKey?: string) => void;
  triggerCasualFamilyChat: () => void;
  clearFamilyBanter: () => void;
  openCulinarySpot: (spot: CulinarySpotId | null) => void;
  orderCulinaryItem: (itemId: string) => void;
  grantWarmDrink: (type: HeldDrinkVisual, label: string, isHot?: boolean) => void;
  clearHeldDrink: () => void;
  setWardrobeOpen: (open: boolean) => void;
  setDamarOutfit: (outfitId: DamarOutfitId) => void;
  setNadiaOutfit: (outfitId: NadiaOutfitId) => void;
  setKiraOutfit: (outfitId: KiraOutfitId) => void;
  cycleLivingRoomTv: () => void;
  cycleMelatiProjector: () => void;
  buyBalloonForKira: () => void;
  markCatFed: () => void;
  incrementPaperBoats: () => void;
  openPhone: (app?: 'home' | 'chat' | 'calls' | 'gallery' | 'radio' | 'notes' | 'weather', threadId?: string) => void;
  closePhone: () => void;
  replyToPhonePrompt: (promptId: string, optionId: string, effects?: DialogueEffect) => void;
  markPhoneThreadRead: (threadId: string) => void;
  addPlayerNote: (text: string) => void;
  deletePlayerNote: (id: string) => void;
  addPlayerPhoto: (photo: PlayerPhoto) => void;
  deletePlayerPhoto: (id: string) => void;
  setRadioStation: (station: RadioStationId) => void;
  setRadioPaused: (paused: boolean) => void;
  incrementStepCount: () => void;
  setCloudUserEmail: (email: string | null) => void;
  refreshSlotsFromCloud: () => Promise<void>;
  reloadLocalBackupState: () => void;
  startNewSlot: (slotId: string, journalName: string) => Promise<void>;
  loadSlot: (slotId: string) => void;
  deleteSlot: (slotId: string) => Promise<void>;
  saveCurrentGame: (silent?: boolean) => Promise<void>;
  returnToTitle: () => void;

  // Runtime updates
  setCurrentLocation: (loc: LocationId) => void;
  setInteractPrompt: (prompt: { label: string; sublabel?: string } | null) => void;
  tickPlayTime: () => void;

  // Story & Dialogue Actions
  startDialogue: (dialogueId: string) => void;
  advanceDialogue: () => void;
  chooseDialogueOption: (choice: DialogueChoice) => void;
  closeDialogue: () => void;
  discoverEasterEgg: (easterEggId: string) => void;
  applyEffect: (effect?: DialogueEffect) => void;
  openChapterCardPreview: (chap: ChapterNumber) => void;
  finishChapterTransition: () => void;

  // UI Toggles
  toggleMapJournal: (tab?: 'map' | 'quests' | 'journal') => void;
  closeMapJournal: () => void;
  rideOjekToLocation: (locId: LocationId) => void;
  summonScooterNearby: () => void;
  setPauseOpen: (open: boolean) => void;
  dismissPhoneMessage: () => void;
  showToast: (text: string) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
}

const INITIAL_FRIDGE_NOTES: FridgeNote[] = [
  {
    id: 'fn_init_nadia',
    author: 'nadia',
    text: 'Mas, sup ayam & buah potong ada di rak tengah ya. Jangan lupa istirahat sebentar.',
    color: 'pink',
    createdAt: '07:20',
    tiltDeg: -1.8,
  },
  {
    id: 'fn_init_kira',
    author: 'kira',
    text: 'Ayah jangan lupa main gitar lagi sama Kira di ruang tamu yaa!!',
    color: 'yellow',
    createdAt: '07:35',
    tiltDeg: 1.6,
  },
];

let toastCounter = 0;
let banterTimers: number[] = [];
let drinkTimer: number | null = null;
let casualBanterCursor = 0;

function clearBanterTimers() {
  banterTimers.forEach((id) => window.clearTimeout(id));
  banterTimers = [];
}

function applyAudioSettings(settings: GameSettings) {
  musicEngine.setVolume(settings.musicVolume);
  sfxEngine.setVolume(settings.sfxVolume);
  spatialAmbientEngine.setVolume(settings.sfxVolume);
  voiceManager.setVolume(settings.voiceVolume);
  voiceManager.setEnabled(settings.voiceEnabled);
}

export const useGameStore = create<GameStoreState>((set, get) => {
  const initialSettings = loadLocalSettings();
  applyAudioSettings(initialSettings);

  return {
    screen: 'title',
    transitionChapter: 1,
    isTransitionPreview: false,
    slots: loadLocalSlots(),
    activeSlotId: null,
    journalName: 'Catatan Langkahku',
    playTimeSeconds: 0,

    chapter: 1,
    timeOfDay: 'morning',
    mainStepId: 'ch1_1_sarapan',
    currentLocation: 'rumah_damar',
    emotions: { kejujuranDiri: 0, kehadiranKeluarga: 0, ambisiPelarian: 0 },
    flags: [],
    sideQuests: {},
    discoveredEasterEggs: [],
    journalEntries: [],
    unlockedEndings: loadGlobalUnlockedEndings(),
    activeEnding: null,

    activeDialogue: null,
    activeNodeId: null,
    dialogueHistory: [],
    isMapJournalOpen: false,
    mapJournalTab: 'map',
    isPauseOpen: false,
    interactPrompt: null,
    phoneMessage: null,
    toast: null,
    cloudUserEmail: null,
    lastSaveStatus: null,
    loadingOverlay: {
      visible: false,
      mode: 'boot',
      title: 'Langkah Pulang',
      subtitle: 'Menyiapkan suasana senja kota dan arsip perjalananmu...',
      stageLabel: 'Mengunduh berkas kota 3D & skrip...',
      progress: 0,
    },

    settings: initialSettings,
    isQuickGraphicsOpen: false,
    titlePreviewTime: 'sunset',
    customWaypoint: null,
    isPhotoMode: false,
    isZenMode: false,
    autoTimeCycle: false,
    photoFilter: 'natural',
    photoFrame: 'none',
    isSitting: false,
    isFlyingKite: false,
    isFishing: false,
    fishingBiteReady: false,
    lastFishCatch: null,
    isLittleLibraryOpen: false,
    isBookStallOpen: false,
    isKitchenOpen: false,
    isPhotoAlbumOpen: false,
    isFridgeNotesOpen: false,
    isNewsstandOpen: false,
    isMailboxOpen: false,
    isTelescopeOpen: false,
    telescopeTargetIdx: 0,
    isRtBoardOpen: false,
    isCongklakOpen: false,
    readMailIds: [],
    gardenWatered: false,
    vinylPlaying: false,
    vinylTrackIdx: 0,
    kiraToyTrainOn: false,
    workLaptopClosed: false,
    fridgeNotes: [...INITIAL_FRIDGE_NOTES],
    homeStoveLit: false,
    isRidingScooter: false,
    isRidingBicycle: false,
    isGuitarOpen: false,
    isNadiaLetterOpen: false,
    isEpilogueMode: false,
    epilogueCompleted: false,
    isBagOpen: false,
    umbrellaForcedOff: false,
    isFamilyWalkActive: false,
    familyBanter: null,
    activeCulinarySpot: null,
    heldDrink: null,
    isWardrobeOpen: false,
    damarOutfitId: 'office',
    nadiaOutfitId: 'terracotta',
    kiraOutfitId: 'sunshine',
    livingRoomTvChannel: 1,
    melatiProjectorReel: 1,
    melatiProjectorManualOn: false,
    kiraBalloonColor: null,
    rainbowActiveUntil: 0,
    catFed: false,
    paperBoatsLaunched: 0,

    isPhoneOpen: false,
    phoneApp: 'home',
    phoneThreadId: null,
    repliedPhonePrompts: {},
    readPhoneThreads: [],
    playerNotes: [
      {
        id: 'note_init_1',
        text: 'Jangan lupa beli cat air warna biru untuk Kira sebelum pulang.',
        createdAt: '07:30',
      },
    ],
    playerPhotos: [],
    radioStation: 'auto',
    radioPaused: false,
    stepCount: 0,

    initApp: async () => {
      const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
      // 1. Muat arsip lokal secara instan (tanpa menunggu jaringan!) agar layar judul langsung siap dimainkan
      set({
        slots: loadLocalSlots(),
        unlockedEndings: loadGlobalUnlockedEndings(),
      });

      // 2. Tunggu frame pertama WebGL 3D selesai dirender (maks 1.6 detik agar tidak pernah macet)
      const waitSceneStart = Date.now();
      while (!playerRuntime.perf.sceneReady && Date.now() - waitSceneStart < 1600) {
        await wait(50);
      }

      // Beri sinyal ke SATU-SATUNYA layar loading tunggal di index.html agar mengalir mulus sampai 100% lalu menutup!
      if (typeof window !== 'undefined') {
        const w = window as unknown as { __lpMarkBootReady?: () => void };
        w.__lpMarkBootReady?.();
      }

      // 3. Sinkronisasi awan berjalan senyap di latar belakang (tidak pernah menahan layar loading di sinyal lemah)
      void syncAndLoadAllSlots()
        .then((merged) => {
          set({
            slots: merged,
            unlockedEndings: loadGlobalUnlockedEndings(),
          });
        })
        .catch(() => { });
    },

    showLoadingOverlay: (partial) =>
      set((s) => ({
        loadingOverlay: {
          ...s.loadingOverlay,
          ...partial,
          visible: true,
        },
      })),

    updateLoadingOverlay: (partial) =>
      set((s) => ({
        loadingOverlay: {
          ...s.loadingOverlay,
          ...partial,
        },
      })),

    hideLoadingOverlay: () =>
      set((s) => ({
        loadingOverlay: {
          ...s.loadingOverlay,
          visible: false,
        },
      })),

    setQuickGraphicsOpen: (open) => {
      if (open && document.pointerLockElement) document.exitPointerLock();
      set({ isQuickGraphicsOpen: open });
    },

    setTitlePreviewTime: (time) => set({ titlePreviewTime: time }),

    applyGraphicsPreset: (quality) => {
      const preset = GRAPHICS_PRESETS[quality];
      get().updateSettings(preset);
    },

    setCustomWaypoint: (wp) => {
      set({ customWaypoint: wp });
      if (wp) {
        get().showToast(`Penanda GPS dipasang menuju: ${wp.label}`);
      }
    },

    setPhotoMode: (active) => {
      if (active && document.pointerLockElement) document.exitPointerLock();
      set({ isPhotoMode: active, isZenMode: false, isMapJournalOpen: false, isPauseOpen: false, isQuickGraphicsOpen: false });
    },

    setZenMode: (active) => {
      sfxEngine.play('switch');
      set({
        isZenMode: active,
        isPhotoMode: false,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    toggleAutoTimeCycle: () => {
      const next = !get().autoTimeCycle;
      sfxEngine.play('switch');
      set({ autoTimeCycle: next });
      get().showToast(
        next
          ? 'Siklus Langit Otomatis AKTIF — waktu kota berganti alami (Pagi → Hujan → Senja Pelangi → Malam).'
          : 'Siklus Langit Otomatis dimatikan (waktu tetap).',
      );
    },

    quickCycleTimeOfDay: () => {
      const order: TimeOfDay[] = ['morning', 'sunset', 'rain_dusk', 'night'];
      const cur = get().timeOfDay;
      const next = order[(order.indexOf(cur) + 1) % order.length];
      get().setFreeTimeOfDay(next);
    },

    setPhotoFilter: (filter) => {
      sfxEngine.play('switch');
      set({ photoFilter: filter });
    },

    setPhotoFrame: (frame) => {
      sfxEngine.play('switch');
      set({ photoFrame: frame });
    },

    setSitting: (sitting) => set({ isSitting: sitting }),

    setFlyingKite: (flying) => {
      if (flying) {
        sfxEngine.play('chime');
        playerRuntime.kiteHeight = Math.max(playerRuntime.kiteHeight, 6.5);
        playerRuntime.kitePullBoost = 1.0;
      }
      set({ isFlyingKite: flying });
    },

    setFishing: (fishing) => {
      if (fishing) {
        sfxEngine.play('interact');
        playerRuntime.fishingPhase = 'waiting';
        playerRuntime.fishingWaitTimer = 3.2 + Math.random() * 2.8;
        playerRuntime.fishingBiteTimer = 0;
        playerRuntime.fishingTugAnim = 0;
      } else {
        playerRuntime.fishingPhase = 'idle';
        playerRuntime.fishingWaitTimer = 0;
        playerRuntime.fishingBiteTimer = 0;
      }
      set({ isFishing: fishing, fishingBiteReady: false, lastFishCatch: null });
    },

    setFishingBiteReady: (ready) => {
      if (get().fishingBiteReady === ready) return;
      if (ready) {
        sfxEngine.play('chime');
        triggerHaptic([18, 40, 24], get().settings.hapticsEnabled);
      }
      set({ fishingBiteReady: ready });
    },

    reelFishingCatch: () => {
      const s = get();
      if (!s.isFishing) return;
      playerRuntime.fishingTugAnim = 1.0;

      if (!s.fishingBiteReady) {
        sfxEngine.play('switch');
        s.showToast('Belum ada tarikan—tunggu pelampung merah-putih mencelup air dulu ya!');
        return;
      }

      const caught = LAKE_CATCHES[Math.floor(Math.random() * LAKE_CATCHES.length)];
      sfxEngine.play('chime');
      playerRuntime.fishingPhase = 'waiting';
      playerRuntime.fishingWaitTimer = 4.2 + Math.random() * 2.8;
      playerRuntime.fishingBiteTimer = 0;

      set({ fishingBiteReady: false, lastFishCatch: caught });

      if (!s.flags.includes('caught_first_lake_fish')) {
        s.applyEffect({
          kehadiranKeluarga: 1,
          kejujuranDiri: 1,
          setFlags: ['caught_first_lake_fish'],
          journalEntry: {
            id: 'je_lake_fishing',
            title: 'Memancing Santai di Ujung Dermaga',
            body: 'Di ujung dermaga Danau Senja, aku belajar lagi caranya menunggu tanpa gelisah. Saat ikan menyambar pelampung, aku mengaguminya sebentar lalu melepaskannya kembali ke air yang tenang.',
            chapter: s.chapter,
          },
        });
      }

      if (s.isFamilyWalkActive) {
        s.playFamilyBanter(
          caught.isFunnyJunk
            ? [{ speaker: 'kira', text: 'Hahaha!! Ayah malah mancing sandal jepit tua!! Lucu bangeeet!!' }]
            : [
              { speaker: 'kira', text: `WAAAH dapat ${caught.name}, Ayah!! Cantik banget sisiknya!!` },
              { speaker: 'nadia', text: 'Dilepas lagi ke danau ya, Sayang, biar ikannya pulang ke keluarganya.' },
            ],
          `fw_fish_${caught.id}`,
        );
      }

      s.showToast(`Mendapat ${caught.name} (${caught.weightLabel})! ${caught.releaseNote}`);
    },

    setLittleLibraryOpen: (open) => {
      const s = get();
      if (!open) voiceManager.stop();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isLittleLibraryOpen: open,
        isBookStallOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setBookStallOpen: (open) => {
      const s = get();
      if (!open) voiceManager.stop();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isBookStallOpen: open,
        isLittleLibraryOpen: false,
        isKitchenOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setKitchenOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('interact');
      set({
        isKitchenOpen: open,
        isPhotoAlbumOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setPhotoAlbumOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isPhotoAlbumOpen: open,
        isFridgeNotesOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setFridgeNotesOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isFridgeNotesOpen: open,
        isNewsstandOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setNewsstandOpen: (open) => {
      const s = get();
      if (!open) voiceManager.stop();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) {
        sfxEngine.play('page');
        if (!s.flags.includes('read_station_newspaper')) {
          s.applyEffect({
            kejujuranDiri: 1,
            setFlags: ['read_station_newspaper'],
            journalEntry: {
              id: 'je_station_newspaper',
              title: 'Membaca Harian Warta Senja di Peron',
              body: 'Sambil mendengar sinyal kereta di Stasiun Senja, aku membaca selembar koran lokal di Kios Warta Senja. Ternyata banyak hal hangat yang diam-diam tumbuh di sudut-sudut kota ini.',
              chapter: s.chapter,
            },
          });
        }
      }
      set({
        isNewsstandOpen: open,
        isMailboxOpen: false,
        isFridgeNotesOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setMailboxOpen: (open) => {
      const s = get();
      if (!open) voiceManager.stop();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) {
        sfxEngine.play('page');
        if (!s.flags.includes('checked_home_mailbox')) {
          s.applyEffect({
            kejujuranDiri: 1,
            setFlags: ['checked_home_mailbox'],
            journalEntry: {
              id: 'je_home_mailbox',
              title: 'Surat-Surat Hangat di Pagar Depan',
              body: 'Kotak surat besi hijau di pagar Jl. Melati No. 14 masih menyimpan kehangatan lama: kartu pos Ibu dari Bandung, undangan gitar dari Bima, surat kerja bakti Pak RT, dan catatan resep kolak dari Bu Wati.',
              chapter: s.chapter,
            },
          });
        }
        if (s.isFamilyWalkActive) {
          s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_home_mailbox, 'fw_home_mailbox');
        }
      }
      set({
        isMailboxOpen: open,
        isTelescopeOpen: false,
        isRtBoardOpen: false,
        isNewsstandOpen: false,
        isFridgeNotesOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setTelescopeOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      sfxEngine.play('switch');
      if (open) {
        if (!s.flags.includes('used_rooftop_telescope')) {
          s.applyEffect({
            kejujuranDiri: 1,
            kehadiranKeluarga: 1,
            setFlags: ['used_rooftop_telescope'],
            journalEntry: {
              id: 'je_rooftop_telescope',
              title: 'Mengintip Rumah dari Teropong Rooftop',
              body: 'Melalui lensa teropong koin di Rooftop Menara Nusantara, aku memandang jauh ke selatan menuju atap Jl. Melati No. 14, Jembatan Lampion, dan sampan di Danau Senja. Semua yang kuperlukan ternyata selalu dekat di hati.',
              chapter: s.chapter,
            },
          });
        }
        if (s.isFamilyWalkActive) {
          s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_rooftop_telescope, 'fw_telescope');
        }
      }
      set({
        isTelescopeOpen: open,
        isRtBoardOpen: false,
        isMailboxOpen: false,
        isNewsstandOpen: false,
        isFridgeNotesOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setTelescopeTargetIdx: (idx) => {
      sfxEngine.play('switch');
      set({ telescopeTargetIdx: idx });
    },

    setCongklakOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      sfxEngine.play('interact');
      set({
        isCongklakOpen: open,
        isRtBoardOpen: false,
        isTelescopeOpen: false,
        isMailboxOpen: false,
        isNewsstandOpen: false,
        isFridgeNotesOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setRtBoardOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) {
        sfxEngine.play('page');
        if (!s.flags.includes('read_rt_bulletin_board')) {
          s.applyEffect({
            kejujuranDiri: 1,
            setFlags: ['read_rt_bulletin_board'],
            journalEntry: {
              id: 'je_rt_bulletin_board',
              title: 'Membaca Papan Pengumuman RT 04 Melati',
              body: 'Di papan pengumuman Perumahan Melati tertempel jadwal kerja bakti Minggu pagi, Posyandu, catatan sayang warga untuk kucing Sore, bahkan namaku di jadwal ronda Malam Sabtu. Rasanya hangat menjadi bagian dari lingkungan ini.',
              chapter: s.chapter,
            },
          });
        }
        if (s.isFamilyWalkActive) {
          s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_rt_board, 'fw_rt_board');
        }
      }
      set({
        isRtBoardOpen: open,
        isTelescopeOpen: false,
        isMailboxOpen: false,
        isNewsstandOpen: false,
        isFridgeNotesOpen: false,
        isPhotoAlbumOpen: false,
        isKitchenOpen: false,
        isBookStallOpen: false,
        isLittleLibraryOpen: false,
        isWardrobeOpen: false,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    markMailRead: (mailId) => {
      set((s) => ({
        readMailIds: s.readMailIds.includes(mailId) ? s.readMailIds : [...s.readMailIds, mailId],
      }));
      void get().saveCurrentGame(true);
    },

    waterHomeGarden: () => {
      const s = get();
      playerRuntime.gardenWaterTimer = 4.5;
      sfxEngine.playWateringSpray();
      set({ gardenWatered: true });

      if (!s.flags.includes('watered_nadia_garden')) {
        s.applyEffect({
          kehadiranKeluarga: 1,
          kejujuranDiri: 1,
          setFlags: ['watered_nadia_garden'],
          journalEntry: {
            id: 'je_nadia_garden',
            title: 'Merawat Pot Melati di Halaman Depan',
            body: 'Gemericik air dari gembor hijau menyegarkan pot melati, mawar merah muda, dan bunga matahari kecil milik Kira di teras depan. Aroma tanah basah mengingatkan bahwa rumah selalu tumbuh saat dirawat bersama.',
            chapter: s.chapter,
          },
        });
      }

      s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_water_garden, 'fw_water_garden');
      s.showToast(
        s.timeOfDay === 'rain_dusk'
          ? 'Merapikan dan menyiram sudut teduh pot bunga Nadia—kelopak melati & mawar tampak makin segar!'
          : 'Menyiram pot bunga Nadia dengan gembor hijau—kelopak melati, mawar & matahari mini langsung mekar segar!',
      );
    },

    cycleNadaLamaVinyl: () => {
      const s = get();
      const tracks: { title: string; station: 'senja_fm' | 'piano_hujan' | 'langkah_kecil' }[] = [
        { title: 'Piringan Hitam "Senja di Jl. Kenangan" (Side A · Akustik Hangat)', station: 'senja_fm' },
        { title: 'Piringan Hitam "Hujan di Atas Kaca" (Side B · Piano & Rintik)', station: 'piano_hujan' },
        { title: 'Piringan Hitam "Langkah Kecil · Live 2018" (Edisi Kolektor)', station: 'langkah_kecil' },
      ];

      sfxEngine.play('switch');

      // Bila belum berputar -> mulai dari Track 0; bila sudah di track terakhir -> hentikan putaran dengan elegan
      if (!s.vinylPlaying) {
        const chosen = tracks[0];
        set({ vinylPlaying: true, vinylTrackIdx: 0 });
        s.setRadioStation(chosen.station);
        if (!s.flags.includes('played_vinyl_nada_lama')) {
          s.applyEffect({
            kejujuranDiri: 1,
            setFlags: ['played_vinyl_nada_lama'],
            journalEntry: {
              id: 'je_vinyl_nada_lama',
              title: 'Piringan Hitam yang Berputar di "Nada Lama"',
              body: 'Begitu jarum turntable menyentuh alur piringan hitam di meja kasir Toko Musik "Nada Lama", suara hangat akustik langsung memenuhi ruangan. Di tengah kota yang selalu terburu-buru, musik analog mengajarkan caranya mendengarkan secara utuh.',
              chapter: s.chapter,
            },
          });
        }
        if (s.isFamilyWalkActive) {
          s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_vinyl_turntable, 'fw_vinyl_play');
        }
        s.showToast(`Memutar ${chosen.title} di turntable "Nada Lama"!`);
        return;
      }

      const nextIdx = s.vinylTrackIdx + 1;
      if (nextIdx >= tracks.length) {
        set({ vinylPlaying: false, vinylTrackIdx: 0 });
        s.setRadioStation('auto');
        s.showToast('Jarum turntable diangkat—piringan hitam di "Nada Lama" berhenti berputar.');
      } else {
        const chosen = tracks[nextIdx];
        set({ vinylPlaying: true, vinylTrackIdx: nextIdx });
        s.setRadioStation(chosen.station);
        s.showToast(`Mengganti ke ${chosen.title}!`);
      }
    },

    toggleKiraToyTrain: () => {
      const s = get();
      const next = !s.kiraToyTrainOn;
      set({ kiraToyTrainOn: next });

      if (next) {
        sfxEngine.playToyTrainWhistle();
        if (!s.flags.includes('played_kira_toy_train')) {
          s.applyEffect({
            kehadiranKeluarga: 1,
            setFlags: ['played_kira_toy_train'],
            journalEntry: {
              id: 'je_kira_toy_train',
              title: 'Kereta Kayu Mungil di Karpet Kira',
              body: 'Begitu kereta mainan kayu di karpet sudut Kira menyala dan melaju memutar di rel kayunya, suara "tut-tut!" kecil itu langsung mengundang senyum. Kadang kebahagiaan di rumah memang sesederhana duduk di lantai menemani anak bermain.',
              chapter: s.chapter,
            },
          });
        }
        s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_toy_train, 'fw_toy_train');
        s.showToast('Tut-tut! Kereta mainan kayu Kira melaju ceria mengitari rel bundar di karpet!');
      } else {
        sfxEngine.play('switch');
        s.showToast('Kereta mainan kayu Kira berhenti rapi di stasiun kecilnya.');
      }
    },

    toggleWorkLaptop: () => {
      const s = get();
      const nextClosed = !s.workLaptopClosed;
      set({ workLaptopClosed: nextClosed });

      if (nextClosed) {
        sfxEngine.play('switch');
        sfxEngine.play('chime');
        if (!s.flags.includes('closed_work_laptop_home')) {
          s.applyEffect({
            kejujuranDiri: 2,
            kehadiranKeluarga: 1,
            setFlags: ['closed_work_laptop_home'],
            journalEntry: {
              id: 'je_close_work_laptop',
              title: 'Menutup Layar Laptop di Rumah',
              body: 'Aku menekan pelan layar laptop kantor sampai tertutup rapat dan mematikan lampu kerja di meja sudut. Untuk malam ini, tidak ada email atau laporan yang lebih mendesak daripada suara Nadia dan tawa Kira di ruang tamu.',
              chapter: s.chapter,
            },
          });
        }
        s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_close_laptop, 'fw_close_laptop');
        s.showToast('Klik. Laptop kantor ditutup & lampu kerja dipadamkan—waktu ini sepenuhnya milik rumah.');
      } else {
        sfxEngine.play('switch');
        s.showToast('Laptop meja kerja & lampu belajar dinyalakan kembali.');
      }
    },

    addFridgeNote: (text, color) => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const tilt = ((Date.now() % 7) - 3) * 0.65;

      const damarNote: FridgeNote = {
        id: `fn_damar_${Date.now()}`,
        author: 'damar',
        text: clean,
        color,
        createdAt: timeStr,
        tiltDeg: tilt,
      };

      // Balasan catatan kecil hangat dari Nadia atau Kira menyesuaikan isi pesan Damar!
      const low = clean.toLowerCase();
      let replyAuthor: 'nadia' | 'kira' = 'nadia';
      let replyColor: FridgeNoteColor = 'pink';
      let replyText = 'Bacanya aja sudah bikin tersenyum, Mas. Hati-hati di jalan, rumah selalu menunggumu.';

      if (low.includes('gitar') || low.includes('lagu') || low.includes('musik') || low.includes('layang') || low.includes('merpati')) {
        replyAuthor = 'kira';
        replyColor = 'sky';
        replyText = 'YEEEY!! Kira tunggu ya, Ayah! Janji jangan lupa nanti Kira ingetin lagi!!';
      } else if (low.includes('martabak') || low.includes('roti') || low.includes('es krim') || low.includes('sup') || low.includes('makan')) {
        replyAuthor = 'kira';
        replyColor = 'mint';
        replyText = 'Asyiiik makan enak bareng Ayah sama Bunda!! Kira sisain tempat paling nyaman di meja makan!';
      } else if (low.includes('pulang') || low.includes('rindu') || low.includes('kangen') || low.includes('terima kasih') || low.includes('maaf')) {
        replyAuthor = 'nadia';
        replyColor = 'pink';
        replyText = 'Terima kasih ya Mas... kalimat kecil begini di pintu kulkas rasanya jauh lebih hangat dari apa pun.';
      } else if (Date.now() % 2 === 0) {
        replyAuthor = 'kira';
        replyColor = 'mint';
        replyText = 'Kira tempel stiker bintang di samping catatan Ayah biar pintu kulkasnya makin keren!';
      }

      const replyNote: FridgeNote = {
        id: `fn_reply_${Date.now() + 1}`,
        author: replyAuthor,
        text: replyText,
        color: replyColor,
        createdAt: timeStr,
        tiltDeg: -tilt * 0.85,
      };

      sfxEngine.play('page');
      set((s) => ({
        fridgeNotes: [replyNote, damarNote, ...s.fridgeNotes].slice(0, 12),
      }));

      const s = get();
      if (!s.flags.includes('wrote_fridge_note')) {
        s.applyEffect({
          kehadiranKeluarga: 2,
          kejujuranDiri: 1,
          setFlags: ['wrote_fridge_note'],
          journalEntry: {
            id: 'je_fridge_notes',
            title: 'Catatan Kecil di Pintu Kulkas',
            body: 'Aku menempelkan selembar catatan kecil dengan magnet di pintu kulkas rumah. Ternyata tidak butuh percakapan panjang untuk membuat Nadia dan Kira tahu bahwa aku selalu memikirkan mereka.',
            chapter: s.chapter,
          },
        });
      }

      s.playFamilyBanter([{ speaker: replyAuthor, text: replyText }], `fw_fridge_${Date.now()}`);
      s.showToast(
        `${replyAuthor === 'nadia' ? 'Nadia' : 'Kira'} langsung menempelkan balasan catatan di pintu kulkas!`,
      );
      void s.saveCurrentGame(true);
    },

    deleteFridgeNote: (id) => {
      sfxEngine.play('switch');
      set((s) => ({
        fridgeNotes: s.fridgeNotes.filter((n) => n.id !== id),
      }));
      void get().saveCurrentGame(true);
    },

    cycleKitchenRadio: () => {
      const s = get();
      const order: RadioStationId[] = ['senja_fm', 'langkah_kecil', 'piano_hujan', 'malam_rooftop', 'auto'];
      sfxEngine.play('switch');

      if (s.radioPaused || s.radioStation === 'auto') {
        s.setRadioStation('senja_fm');
        s.showToast('Radio Dapur menyala: Radio Senja 98.4 FM (Akustik Sore).');
        return;
      }

      const curIdx = order.indexOf(s.radioStation);
      const next = order[(curIdx + 1) % order.length];
      if (next === 'auto') {
        s.setRadioStation('auto');
        s.showToast('Radio Dapur dimatikan — suasana rumah kembali hening.');
      } else {
        s.setRadioStation(next);
        const info = RADIO_STATIONS.find((r) => r.id === next);
        s.showToast(`Radio Dapur berganti saluran: ${info?.name ?? next}`);
      }
    },

    cookHomeRecipe: (recipeId) => {
      const s = get();
      const recipe = HOME_KITCHEN_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;

      sfxEngine.playKitchenSizzle();

      if (drinkTimer) window.clearTimeout(drinkTimer);
      drinkTimer = window.setTimeout(() => {
        set({ heldDrink: null });
      }, 30000);

      set({
        isKitchenOpen: false,
        homeStoveLit: true,
        heldDrink: { type: recipe.heldVisual, isHot: true, label: recipe.name },
      });

      const flagKey = `cooked_${recipe.id}`;
      if (!s.flags.includes(flagKey)) {
        s.applyEffect({
          kehadiranKeluarga: 2,
          kejujuranDiri: 1,
          setFlags: [flagKey],
          journalEntry:
            recipe.journalTitle && recipe.journalBody
              ? {
                id: `je_${flagKey}`,
                title: recipe.journalTitle,
                body: recipe.journalBody,
                chapter: s.chapter,
              }
              : undefined,
        });
      }

      if (recipe.familyLines.length > 0) {
        s.playFamilyBanter(recipe.familyLines, `fw_${recipe.id}`);
      }
      s.showToast(`${recipe.name}: "${recipe.aromaNote}"`);
    },

    setRidingScooter: (riding) => {
      if (!riding) {
        sfxEngine.setScooterEngine(false, 0);
      }
      set({ isRidingScooter: riding });
    },

    setRidingBicycle: (riding) => {
      set({ isRidingBicycle: riding });
      if (riding && !get().flags.includes('rode_city_bicycle')) {
        get().applyEffect({
          kejujuranDiri: 1,
          setFlags: ['rode_city_bicycle'],
          journalEntry: {
            id: 'je_city_bicycle',
            title: 'Mengayuh Sepeda di Tepi Taman Kota',
            body: 'Angin sore terasa jauh lebih jujur ketika dikayuh sendiri dengan sepeda klasik di tepi Taman Danau—hanya bunyi bel kring-kring dan dedaunan yang berbisik pelan.',
            chapter: get().chapter,
          },
        });
      }
    },

    setGuitarOpen: (open) => {
      if (open && document.pointerLockElement) document.exitPointerLock();
      set({
        isGuitarOpen: open,
        isNadiaLetterOpen: false,
        isBagOpen: false,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setNadiaLetterOpen: (open) => {
      if (!open) voiceManager.stop();
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isNadiaLetterOpen: open,
        isGuitarOpen: false,
        isBagOpen: false,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    startPlayableEpilogue: () => {
      const endingId = get().activeEnding ?? 'good';
      const meta = EPILOGUE_MORNING_META[endingId];
      clearBanterTimers();
      resetCompanionsToHome();
      setRuntimePosition([-20.8, 0.08, 69.2], 0.9);
      musicEngine.start();
      musicEngine.setContext('home', meta.timeOfDay);
      sfxEngine.playMemoryChime();
      set({
        screen: 'playing',
        isEpilogueMode: true,
        epilogueCompleted: false,
        isFamilyWalkActive: false,
        familyBanter: null,
        timeOfDay: meta.timeOfDay,
        currentLocation: 'rumah_damar',
        isGuitarOpen: false,
        isNadiaLetterOpen: false,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
      });
      get().startDialogue(meta.introDialogueId);
    },

    exitEpilogueToEnding: () => {
      voiceManager.stop();
      clearBanterTimers();
      if (get().activeEnding) {
        musicEngine.setContext('ending', 'night');
        set({
          isEpilogueMode: false,
          activeDialogue: null,
          activeNodeId: null,
          screen: 'ending',
        });
      } else {
        set({ isEpilogueMode: false });
      }
    },

    setBagOpen: (open) => {
      const s = get();
      if (!open && !s.activeDialogue) voiceManager.stop();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('page');
      set({
        isBagOpen: open,
        isGuitarOpen: false,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isQuickGraphicsOpen: false,
        isPhotoMode: false,
      });
    },

    toggleUmbrella: () => {
      const next = !get().umbrellaForcedOff;
      sfxEngine.play('switch');
      set({ umbrellaForcedOff: next });
      get().showToast(next ? 'Payung hujan dilipat.' : 'Payung bening dibuka.');
    },

    setFreeTimeOfDay: (time) => {
      const prevTime = get().timeOfDay;
      sfxEngine.play('switch');
      const loc = getLocationAtPosition(playerRuntime.position);
      musicEngine.setContext(loc.musicMood, time);

      const rainJustCleared = prevTime === 'rain_dusk' && (time === 'morning' || time === 'sunset');
      const nextRainbowUntil = rainJustCleared
        ? Date.now() + 120000
        : time === 'rain_dusk' || time === 'night'
          ? 0
          : get().rainbowActiveUntil;

      set({ timeOfDay: time, rainbowActiveUntil: nextRainbowUntil });

      if (rainJustCleared) {
        sfxEngine.play('chime');
        if (!get().flags.includes('saw_after_rain_rainbow')) {
          get().applyEffect({
            kejujuranDiri: 1,
            setFlags: ['saw_after_rain_rainbow'],
            journalEntry: {
              id: 'je_after_rain_rainbow',
              title: 'Pelangi Tipis Sehabis Hujan',
              body: 'Begitu rintik hujan reda dan langit kembali terbuka, seberkas pelangi pastel tipis melengkung tenang di atas Danau Senja. Hal-hal baik sering kali hanya muncul setelah kita berani melewati hujan.',
              chapter: get().chapter,
            },
          });
        }
        if (get().isFamilyWalkActive) {
          get().playFamilyBanter(EVENT_FAMILY_BANTERS.after_rain_rainbow, 'fw_rainbow');
        }
        get().showToast('Hujan reda—lihat ke langit barat di atas Danau Senja, pelangi tipis mulai muncul!');
        return;
      }

      const labels: Record<TimeOfDay, string> = {
        morning: 'Pagi Cerah',
        sunset: 'Senja Keemasan',
        rain_dusk: 'Sore Berhujan (Payung aktif otomatis!)',
        night: 'Malam Tenang',
      };
      get().showToast(`Suasana kota diubah ke: ${labels[time]}`);
    },

    clearFamilyBanter: () => {
      clearBanterTimers();
      set({ familyBanter: null });
    },

    playFamilyBanter: (lines, voiceKey = 'fw') => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue || lines.length === 0) return;
      clearBanterTimers();

      let delayMs = 0;
      lines.forEach((line, idx) => {
        const showTimer = window.setTimeout(() => {
          const cur = get();
          if (cur.screen !== 'playing' || cur.activeDialogue) return;
          set({
            familyBanter: {
              id: Date.now() + idx,
              speaker: line.speaker,
              text: line.text,
            },
          });
          voiceManager.speak(`${voiceKey}_${idx}`, line.speaker, line.text);
        }, delayMs);
        banterTimers.push(showTimer);

        // Estimasi durasi baca natural per baris (3.6 - 5.2 detik)
        const readDuration = Math.min(5400, Math.max(3600, line.text.length * 52 + 1200));
        delayMs += readDuration;
      });

      const endTimer = window.setTimeout(() => {
        set({ familyBanter: null });
      }, delayMs + 450);
      banterTimers.push(endTimer);
    },

    toggleFamilyWalk: () => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue) return;
      if (s.isRidingScooter || s.isRidingBicycle) {
        s.showToast('Parkir kendaraan dulu [E] sebelum mengajak Nadia & Kira jalan santai.');
        return;
      }

      const nextActive = !s.isFamilyWalkActive;
      sfxEngine.play(nextActive ? 'chime' : 'switch');

      if (nextActive) {
        const [px, py, pz] = playerRuntime.position;
        const nearHome = py < 5 && Math.hypot(px - -18.5, pz - 66) < 15;
        if (!nearHome) {
          // Nadia & Kira menyusul tepat di sisi Damar secara mulus
          playerRuntime.companions.snapPending = true;
        }
        set({ isFamilyWalkActive: true });

        if (!s.flags.includes('first_family_walk')) {
          s.applyEffect({
            kehadiranKeluarga: 2,
            setFlags: ['first_family_walk'],
            journalEntry: {
              id: 'je_family_walk',
              title: 'Jalan Sore Bersama Nadia & Kira',
              body: 'Hari ini aku mengajak Nadia dan Kira berjalan santai menyusuri sudut-sudut kota. Tidak ada rapat, tidak ada ponsel berdering—hanya langkah kaki kami bertiga yang sejajar.',
              chapter: s.chapter,
            },
          });
        }
        s.showToast('Nadia & Kira ikut berjalan bersamamu! Tekan [T] untuk ngobrol santai atau [G] antar pulang.');
        s.playFamilyBanter(
          nearHome ? EVENT_FAMILY_BANTERS.walk_start_home : EVENT_FAMILY_BANTERS.walk_start_away,
          'fw_start',
        );
      } else {
        set({ isFamilyWalkActive: false });
        resetCompanionsToHome();
        s.showToast('Nadia & Kira kembali beristirahat di Rumah Jl. Melati No. 14.');
        s.playFamilyBanter(EVENT_FAMILY_BANTERS.walk_end, 'fw_end');
      }
    },

    triggerCasualFamilyChat: () => {
      const s = get();
      if (!s.isFamilyWalkActive || s.activeDialogue || s.screen !== 'playing') return;
      const lines = CASUAL_FAMILY_BANTERS[casualBanterCursor % CASUAL_FAMILY_BANTERS.length];
      casualBanterCursor += 1;
      sfxEngine.play('interact');
      s.playFamilyBanter(lines, `fw_casual_${casualBanterCursor}`);
    },

    openCulinarySpot: (spot) => {
      const s = get();
      if (spot && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (spot && document.pointerLockElement) document.exitPointerLock();
      if (spot) sfxEngine.play('interact');
      set({
        activeCulinarySpot: spot,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    clearHeldDrink: () => {
      if (drinkTimer) {
        window.clearTimeout(drinkTimer);
        drinkTimer = null;
      }
      set({ heldDrink: null });
    },

    grantWarmDrink: (type, label, isHot = true) => {
      if (drinkTimer) window.clearTimeout(drinkTimer);
      drinkTimer = window.setTimeout(() => {
        set({ heldDrink: null });
      }, 30000);
      set({ heldDrink: { type, isHot, label } });
    },

    orderCulinaryItem: (itemId) => {
      const s = get();
      const item = CULINARY_MENU_ITEMS.find((m) => m.id === itemId);
      if (!item) return;
      const spot = CULINARY_SPOTS[item.spot];

      sfxEngine.play(item.isHot ? 'coffee' : 'chime');

      // Dudukkan Damar di kursi / bangku kayu tempat kuliner + tampilkan hidangan hangat di meja & tangan
      playerRuntime.sitState = {
        active: true,
        label: spot.title,
        seatPos: [...spot.seatPos],
        lookAt: [...spot.lookAt],
        standPos: [...spot.standPos],
        seatYaw: spot.seatYaw,
        holdingCoffee: true,
        drinkVisual: item.drinkVisual,
        tablePropPos: [...spot.tablePropPos],
        tableIsHot: item.isHot,
      };

      if (drinkTimer) window.clearTimeout(drinkTimer);
      drinkTimer = window.setTimeout(() => {
        set({ heldDrink: null });
      }, 28000);

      set({
        activeCulinarySpot: null,
        isSitting: true,
        heldDrink: { type: item.drinkVisual, isHot: item.isHot, label: item.name },
      });

      // Tambah kehangatan emosi & catatan jurnal bila mentraktir keluarga pertama kali di tempat ini
      const flagKey = `culinary_${item.id}`;
      if (!s.flags.includes(flagKey)) {
        s.applyEffect({
          kehadiranKeluarga: item.isFamilyTreat ? 2 : 0,
          kejujuranDiri: item.isFamilyTreat ? 1 : 1,
          setFlags: [flagKey],
          journalEntry:
            item.journalTitle && item.journalBody
              ? {
                id: `je_${flagKey}`,
                title: item.journalTitle,
                body: item.journalBody,
                chapter: s.chapter,
              }
              : undefined,
        });
      }

      if (s.isFamilyWalkActive && item.familyReaction.length > 0) {
        s.playFamilyBanter(item.familyReaction, `fw_${item.id}`);
      }
      s.showToast(`${item.name}: "${item.tasteNote}" (Tekan WASD/E berdiri — gelas tetap dibawa sejenak!)`);
    },

    setWardrobeOpen: (open) => {
      const s = get();
      if (open && (s.screen !== 'playing' || s.activeDialogue)) return;
      if (open && document.pointerLockElement) document.exitPointerLock();
      if (open) sfxEngine.play('door');
      set({
        isWardrobeOpen: open,
        activeCulinarySpot: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isBagOpen: false,
        isGuitarOpen: false,
        isQuickGraphicsOpen: false,
      });
    },

    setDamarOutfit: (outfitId) => {
      const outfit = DAMAR_OUTFIT_BY_ID[outfitId];
      if (!outfit) return;
      sfxEngine.play('chime');
      set({ damarOutfitId: outfitId });
      get().showToast(`Damar berganti mengenakan: ${outfit.name}`);
      get().playFamilyBanter([{ speaker: 'nadia', text: outfit.nadiaComment }], `fw_outfit_${outfitId}`);
      void get().saveCurrentGame(true);
    },

    setNadiaOutfit: (outfitId) => {
      const outfit = NADIA_OUTFIT_BY_ID[outfitId];
      if (!outfit) return;
      sfxEngine.play('chime');
      set({ nadiaOutfitId: outfitId });
      get().showToast(`Nadia berganti mengenakan: ${outfit.name}`);
      get().playFamilyBanter([{ speaker: 'nadia', text: outfit.reactionLine }], `fw_nadia_outfit_${outfitId}`);
      void get().saveCurrentGame(true);
    },

    setKiraOutfit: (outfitId) => {
      const outfit = KIRA_OUTFIT_BY_ID[outfitId];
      if (!outfit) return;
      sfxEngine.play('chime');
      set({ kiraOutfitId: outfitId });
      get().showToast(`Kira berganti mengenakan: ${outfit.name}`);
      get().playFamilyBanter([{ speaker: 'kira', text: outfit.reactionLine }], `fw_kira_outfit_${outfitId}`);
      void get().saveCurrentGame(true);
    },

    cycleLivingRoomTv: () => {
      const next = (((get().livingRoomTvChannel + 1) % 4) as 0 | 1 | 2 | 3);
      sfxEngine.play('switch');
      set({ livingRoomTvChannel: next });
      const labels: Record<0 | 1 | 2 | 3, string> = {
        0: 'TV ruang tamu dimatikan—suasana rumah kembali hening.',
        1: 'Saluran 1: Kartun Sore Kesukaan Kira!',
        2: 'Saluran 2: Prakiraan Cuaca & Lalu Lintas Kota.',
        3: 'Saluran 3: Panggung Akustik Senja Nusantara.',
      };
      get().showToast(labels[next]);
      if (next === 1) {
        get().playFamilyBanter(
          [{ speaker: 'kira', text: 'Yeay! Kartun kesukaan Kira lagi tayang, Ayah!' }],
          'fw_tv_1',
        );
      } else if (next === 3) {
        get().playFamilyBanter(
          [{ speaker: 'nadia', text: 'Eh, acara musik akustik nih, Mas. Enak ya suasananya.' }],
          'fw_tv_3',
        );
      }
    },

    cycleMelatiProjector: () => {
      const s = get();
      const isCurrentlyOn = s.melatiProjectorReel > 0 && (s.timeOfDay !== 'morning' || s.melatiProjectorManualOn);
      const next: 0 | 1 | 2 | 3 = !isCurrentlyOn
        ? 1
        : (((s.melatiProjectorReel + 1) % 4) as 0 | 1 | 2 | 3);

      sfxEngine.play(next === 0 ? 'switch' : 'chime');
      set({
        melatiProjectorReel: next,
        melatiProjectorManualOn: next !== 0,
      });

      const labels: Record<0 | 1 | 2 | 3, string> = {
        0: 'Proyektor Layar Warga RT 04 dimatikan (mode siaga).',
        1: 'Layar Proyektor RT 04 memutar Film Pendek: “Sore di Kota Senja”.',
        2: 'Layar Proyektor RT 04 berganti ke: “Wayang Bayangan & Dongeng Malam”.',
        3: 'Layar Proyektor RT 04 memutar: “Arsip Kerja Bakti & 17-an Perumahan Melati”.',
      };
      s.showToast(labels[next]);

      if (next !== 0 && !s.flags.includes('used_melati_projector')) {
        s.applyEffect({
          kehadiranKeluarga: 1,
          kejujuranDiri: 1,
          setFlags: ['used_melati_projector'],
          journalEntry: {
            id: 'je_melati_projector',
            title: 'Layar Proyektor Warga Perumahan Melati',
            body: 'Di halaman teduh Perumahan Melati, warga memasang layar proyektor kain putih lengkap dengan tikar dan gorengan hangat. Menonton siluet film pendek bersama tetangga membuat malam kompleks terasa seperti rumah besar.',
            chapter: s.chapter,
          },
        });
      }
      if (next !== 0 && s.isFamilyWalkActive) {
        s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_melati_projector, `fw_projector_${next}`);
      }
    },

    buyBalloonForKira: () => {
      const s = get();
      const palette: { hex: string; name: string }[] = [
        { hex: '#f43f5e', name: 'Merah Stroberi' },
        { hex: '#facc15', name: 'Kuning Matahari' },
        { hex: '#38bdf8', name: 'Biru Langit' },
        { hex: '#a855f7', name: 'Ungu Lavender' },
        { hex: '#34d399', name: 'Hijau Mint' },
      ];
      const curIdx = palette.findIndex((p) => p.hex === s.kiraBalloonColor);
      const next = palette[(curIdx + 1) % palette.length];
      sfxEngine.playBalloonCheer();
      set({ kiraBalloonColor: next.hex });

      if (!s.flags.includes('bought_balloon_kira')) {
        s.applyEffect({
          kehadiranKeluarga: 2,
          kejujuranDiri: 1,
          setFlags: ['bought_balloon_kira'],
          journalEntry: {
            id: 'je_park_balloon_kira',
            title: 'Balon Gas Warna-Warni untuk Kira',
            body: 'Di tepi Taman Bermain Anak, aku membelikan balon gas warna-warni dari Mang Dedi untuk Kira. Melihat balon itu melayang riang di atas kepalanya sepanjang langkah kami terasa begitu membahagiakan.',
            chapter: s.chapter,
          },
        });
      }

      if (s.isFamilyWalkActive) {
        s.playFamilyBanter(EVENT_FAMILY_BANTERS.activity_park_balloon, `fw_balloon_${next.name}`);
      }
      s.showToast(`Balon gas ${next.name} dari Mang Dedi kini melayang ceria di dekat Kira!`);
    },

    markCatFed: () => {
      const already = get().catFed;
      set({ catFed: true });
      if (!already) {
        get().applyEffect({ kehadiranKeluarga: 1, setFlags: ['fed_cat_sore'] });
      }
    },

    incrementPaperBoats: () => {
      const prev = get().paperBoatsLaunched;
      set({ paperBoatsLaunched: prev + 1 });
      if (prev === 0) {
        get().applyEffect({ kehadiranKeluarga: 1, setFlags: ['launched_paper_boat'] });
      } else {
        void get().saveCurrentGame(true);
      }
    },

    openPhone: (app, threadId) => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue) return;
      if (document.pointerLockElement) document.exitPointerLock();
      sfxEngine.play('switch');
      set({
        isPhoneOpen: true,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isQuickGraphicsOpen: false,
        isPhotoMode: false,
        phoneApp: app ?? 'home',
        phoneThreadId: threadId ?? s.phoneThreadId,
      });
    },

    closePhone: () => {
      voiceManager.stop();
      set({ isPhoneOpen: false });
    },

    replyToPhonePrompt: (promptId, optionId, effects) => {
      set((s) => ({
        repliedPhonePrompts: { ...s.repliedPhonePrompts, [promptId]: optionId },
      }));
      if (effects) {
        get().applyEffect(effects);
      }
      void get().saveCurrentGame(true);
    },

    markPhoneThreadRead: (threadId) => {
      set((s) => ({
        readPhoneThreads: s.readPhoneThreads.includes(threadId)
          ? s.readPhoneThreads
          : [...s.readPhoneThreads, threadId],
      }));
    },

    addPlayerNote: (text) => {
      const clean = text.trim();
      if (!clean) return;
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      set((s) => ({
        playerNotes: [{ id: `note_${Date.now()}`, text: clean, createdAt: timeStr }, ...s.playerNotes],
      }));
      void get().saveCurrentGame(true);
    },

    deletePlayerNote: (id) => {
      set((s) => ({
        playerNotes: s.playerNotes.filter((n) => n.id !== id),
      }));
      void get().saveCurrentGame(true);
    },

    addPlayerPhoto: (photo) => {
      set((s) => ({
        playerPhotos: [photo, ...s.playerPhotos].slice(0, 10),
      }));
      void get().saveCurrentGame(true);
    },

    deletePlayerPhoto: (id) => {
      set((s) => ({
        playerPhotos: s.playerPhotos.filter((p) => p.id !== id),
      }));
      void get().saveCurrentGame(true);
    },

    setRadioStation: (station) => {
      set({ radioStation: station, radioPaused: false });
      musicEngine.setRadioPaused(false);
      if (station === 'auto') {
        musicEngine.setRadioOverride(null);
      } else {
        const found = RADIO_STATIONS.find((r) => r.id === station);
        musicEngine.setRadioOverride(found ? found.mood : null);
      }
    },

    setRadioPaused: (paused) => {
      set({ radioPaused: paused });
      musicEngine.setRadioPaused(paused);
    },

    incrementStepCount: () => {
      set((s) => ({ stepCount: s.stepCount + 1 }));
    },

    setCloudUserEmail: (email) => set({ cloudUserEmail: email }),

    refreshSlotsFromCloud: async () => {
      const merged = await syncAndLoadAllSlots();
      set({
        slots: merged,
        unlockedEndings: loadGlobalUnlockedEndings(),
      });
    },

    reloadLocalBackupState: () => {
      set({
        slots: loadLocalSlots(),
        unlockedEndings: loadGlobalUnlockedEndings(),
      });
    },

    startNewSlot: async (slotId, journalName) => {
      const cleanTitle = journalName.trim() || 'Catatan Langkahku';
      const fresh = createFreshSaveSlot(slotId, cleanTitle);
      void saveSlotData(fresh);

      clearBanterTimers();
      resetScooterToHome();
      resetCompanionsToHome();
      setRuntimePosition(fresh.playerPosition, fresh.playerRotation);
      musicEngine.start();
      musicEngine.setContext('home', 'morning');

      // Dunia 3D sudah siap sejak loading awal — langsung masuk tanpa layar loading kedua!
      set((state) => ({
        slots: { ...state.slots, [slotId]: fresh },
        activeSlotId: slotId,
        journalName: fresh.journalName,
        playTimeSeconds: 0,
        chapter: 1,
        timeOfDay: 'morning',
        mainStepId: fresh.mainStepId,
        currentLocation: 'rumah_damar',
        emotions: { ...fresh.emotions },
        flags: [],
        sideQuests: {},
        discoveredEasterEggs: [],
        journalEntries: [...fresh.journalEntries],
        activeEnding: null,
        isEpilogueMode: false,
        epilogueCompleted: false,
        activeDialogue: null,
        activeNodeId: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isFamilyWalkActive: false,
        familyBanter: null,
        repliedPhonePrompts: {},
        readPhoneThreads: [],
        playerNotes: [
          {
            id: 'note_init_1',
            text: 'Jangan lupa beli cat air warna biru untuk Kira sebelum pulang.',
            createdAt: '07:30',
          },
        ],
        playerPhotos: [],
        fridgeNotes: [...INITIAL_FRIDGE_NOTES],
        isMailboxOpen: false,
        isTelescopeOpen: false,
        telescopeTargetIdx: 0,
        isRtBoardOpen: false,
        damarOutfitId: 'office',
        nadiaOutfitId: 'terracotta',
        kiraOutfitId: 'sunshine',
        melatiProjectorReel: 1,
        melatiProjectorManualOn: false,
        kiraBalloonColor: null,
        catFed: false,
        paperBoatsLaunched: 0,
        readMailIds: [],
        gardenWatered: false,
        vinylPlaying: false,
        vinylTrackIdx: 0,
        kiraToyTrainOn: false,
        workLaptopClosed: false,
        stepCount: 0,
        transitionChapter: 1,
        isTransitionPreview: false,
        screen: 'playing',
      }));

      // Buka permainan baru dengan Prolog Sinematik Interaktif "Mimpi Pukul 05.45" sebelum Kartu Sastra Bab I!
      get().startDialogue('prologue_mimpi_0545');
    },

    loadSlot: (slotId) => {
      const slot = get().slots[slotId];
      if (!slot) return;

      const rawPos = Array.isArray(slot.playerPosition) ? slot.playerPosition : [-19.5, 0.08, 67.5];
      const safePos: [number, number, number] = [
        Number.isFinite(rawPos[0]) ? Math.max(-108, Math.min(98, rawPos[0])) : -19.5,
        Number.isFinite(rawPos[1]) ? Math.max(0, Math.min(25, rawPos[1])) : 0.08,
        Number.isFinite(rawPos[2]) ? Math.max(-66, Math.min(88, rawPos[2])) : 67.5,
      ];
      const safeRot = Number.isFinite(slot.playerRotation) ? slot.playerRotation : Math.PI;
      const validTimes: TimeOfDay[] = ['morning', 'sunset', 'rain_dusk', 'night'];
      const safeTime: TimeOfDay = validTimes.includes(slot.timeOfDay) ? slot.timeOfDay : 'morning';
      const safeChapter: ChapterNumber =
        slot.chapter === 2 || slot.chapter === 3 ? slot.chapter : 1;
      const safeFlags = Array.isArray(slot.flags) ? [...slot.flags] : [];
      const safeEggs = Array.isArray(slot.discoveredEasterEggs) ? [...slot.discoveredEasterEggs] : [];
      const safeJournal = Array.isArray(slot.journalEntries) ? [...slot.journalEntries] : [];
      const safeSideQuests =
        slot.sideQuests && typeof slot.sideQuests === 'object' ? { ...slot.sideQuests } : {};
      const safeEmotions: EmotionMetrics = {
        kejujuranDiri: Number(slot.emotions?.kejujuranDiri) || 0,
        kehadiranKeluarga: Number(slot.emotions?.kehadiranKeluarga) || 0,
        ambisiPelarian: Number(slot.emotions?.ambisiPelarian) || 0,
      };
      const loc = getLocationAtPosition(safePos);

      clearBanterTimers();
      resetScooterToHome();
      resetCompanionsToHome();
      setRuntimePosition(safePos, safeRot);
      musicEngine.start();
      musicEngine.setContext(loc.musicMood, safeTime);

      // Langsung masuk ke dunia 3D dengan mereset seluruh status modal/kendaraan agar 100% bersih
      set({
        activeSlotId: slot.slotId,
        journalName: slot.journalName || 'Catatan Langkahku',
        playTimeSeconds: Number(slot.playTimeSeconds) || 0,
        chapter: safeChapter,
        timeOfDay: safeTime,
        mainStepId: slot.mainStepId || 'ch1_1_sarapan',
        currentLocation: loc.id,
        emotions: safeEmotions,
        flags: safeFlags,
        sideQuests: safeSideQuests,
        discoveredEasterEggs: safeEggs,
        journalEntries: safeJournal,
        unlockedEndings: Array.from(new Set([...get().unlockedEndings, ...(slot.unlockedEndings || [])])),
        activeEnding: null,
        isEpilogueMode: false,
        epilogueCompleted: false,
        activeDialogue: null,
        activeNodeId: null,
        dialogueHistory: [],
        isMapJournalOpen: false,
        isPauseOpen: false,
        isQuickGraphicsOpen: false,
        isPhotoMode: false,
        isZenMode: false,
        isSitting: false,
        isFlyingKite: false,
        isFishing: false,
        fishingBiteReady: false,
        isRidingScooter: false,
        isRidingBicycle: false,
        heldDrink: null,
        activeCulinarySpot: null,
        isBagOpen: false,
        isGuitarOpen: false,
        isNadiaLetterOpen: false,
        isWardrobeOpen: false,
        isLittleLibraryOpen: false,
        isBookStallOpen: false,
        isKitchenOpen: false,
        isPhotoAlbumOpen: false,
        isFridgeNotesOpen: false,
        isNewsstandOpen: false,
        isCongklakOpen: false,
        isPhoneOpen: false,
        isFamilyWalkActive: false,
        familyBanter: null,
        repliedPhonePrompts: slot.repliedPhonePrompts ?? {},
        readPhoneThreads: Array.isArray(slot.readPhoneThreads) ? [...slot.readPhoneThreads] : [],
        playerNotes: Array.isArray(slot.playerNotes)
          ? [...slot.playerNotes]
          : [
              {
                id: 'note_init_1',
                text: 'Jangan lupa beli cat air warna biru untuk Kira sebelum pulang.',
                createdAt: '07:30',
              },
            ],
        playerPhotos: Array.isArray(slot.playerPhotos) ? [...slot.playerPhotos].slice(0, 10) : [],
        fridgeNotes:
          Array.isArray(slot.fridgeNotes) && slot.fridgeNotes.length > 0
            ? [...slot.fridgeNotes]
            : [...INITIAL_FRIDGE_NOTES],
        isMailboxOpen: false,
        isTelescopeOpen: false,
        telescopeTargetIdx: 0,
        isRtBoardOpen: false,
        damarOutfitId:
          slot.damarOutfitId && slot.damarOutfitId in DAMAR_OUTFIT_BY_ID
            ? (slot.damarOutfitId as DamarOutfitId)
            : 'office',
        nadiaOutfitId:
          slot.nadiaOutfitId && slot.nadiaOutfitId in NADIA_OUTFIT_BY_ID
            ? (slot.nadiaOutfitId as NadiaOutfitId)
            : 'terracotta',
        kiraOutfitId:
          slot.kiraOutfitId && slot.kiraOutfitId in KIRA_OUTFIT_BY_ID
            ? (slot.kiraOutfitId as KiraOutfitId)
            : 'sunshine',
        melatiProjectorReel: 1,
        melatiProjectorManualOn: false,
        kiraBalloonColor: safeFlags.includes('bought_balloon_kira') ? '#f43f5e' : null,
        catFed: typeof slot.catFed === 'boolean' ? slot.catFed : safeFlags.includes('fed_cat_sore'),
        paperBoatsLaunched: Number(slot.paperBoatsLaunched) || 0,
        readMailIds:
          Array.isArray(slot.readMailIds) && slot.readMailIds.length > 0
            ? [...slot.readMailIds]
            : safeFlags.includes('checked_home_mailbox')
              ? ['mail_ibu_bandung']
              : [],
        gardenWatered: safeFlags.includes('watered_nadia_garden'),
        vinylPlaying: false,
        vinylTrackIdx: 0,
        kiraToyTrainOn: false,
        workLaptopClosed: safeFlags.includes('closed_work_laptop_home'),
        stepCount: Number(slot.stepCount) || 0,
        screen: 'playing',
      });
      get().showToast(`Melanjutkan perjalanan: ${slot.journalName || 'Catatan Langkahku'} (Bab ${safeChapter})`);
    },

    deleteSlot: async (slotId) => {
      await deleteSlotData(slotId);
      set((state) => {
        const next = { ...state.slots };
        delete next[slotId];
        return { slots: next };
      });
    },

    saveCurrentGame: async (silent = false) => {
      const s = get();
      if (!s.activeSlotId) return;

      const payload: SaveSlotData = {
        slotId: s.activeSlotId,
        journalName: s.journalName,
        updatedAt: new Date().toISOString(),
        playTimeSeconds: s.playTimeSeconds,
        chapter: s.chapter,
        timeOfDay: s.timeOfDay,
        mainStepId: s.mainStepId,
        playerPosition: [...playerRuntime.position] as [number, number, number],
        playerRotation: playerRuntime.rotationY,
        emotions: { ...s.emotions },
        flags: [...s.flags],
        sideQuests: { ...s.sideQuests },
        discoveredEasterEggs: [...s.discoveredEasterEggs],
        journalEntries: [...s.journalEntries],
        unlockedEndings: [...s.unlockedEndings],
        completedEnding: s.activeEnding ?? undefined,
        repliedPhonePrompts: { ...s.repliedPhonePrompts },
        readPhoneThreads: [...s.readPhoneThreads],
        playerNotes: [...s.playerNotes],
        playerPhotos: s.playerPhotos.slice(0, 10),
        fridgeNotes: [...s.fridgeNotes],
        stepCount: s.stepCount,
        damarOutfitId: s.damarOutfitId,
        nadiaOutfitId: s.nadiaOutfitId,
        kiraOutfitId: s.kiraOutfitId,
        readMailIds: [...s.readMailIds],
        catFed: s.catFed,
        paperBoatsLaunched: s.paperBoatsLaunched,
      };

      const res = await saveSlotData(payload);
      const statusLabel = res.cloudSynced && res.localOk
        ? 'Tersimpan ke perangkat & awan'
        : res.cloudSynced
          ? 'Tersimpan ke awan (memori lokal penuh)'
          : res.localOk
            ? res.trimmedPhotos
              ? 'Tersimpan di perangkat (galeri lama dirapikan)'
              : 'Tersimpan di perangkat'
            : 'Penyimpanan penuh — unduh cadangan .JSON';

      set((state) => ({
        slots: { ...state.slots, [payload.slotId]: res.persistedSlot },
        ...(res.trimmedPhotos && Array.isArray(res.persistedSlot.playerPhotos)
          ? { playerPhotos: res.persistedSlot.playerPhotos }
          : {}),
        lastSaveStatus: statusLabel,
      }));
      if (!res.localOk && !res.cloudSynced) {
        get().showToast('Memori browser penuh — buka Pengaturan lalu Unduh Cadangan (.JSON) agar progres aman!');
      } else if (!silent) {
        get().showToast(
          res.cloudSynced && res.localOk
            ? 'Progres tersimpan (Lokal & Cloud).'
            : res.cloudSynced
              ? 'Progres tersimpan ke Cloud.'
              : 'Progres tersimpan di perangkat.',
        );
      }
    },

    returnToTitle: () => {
      clearBanterTimers();
      resetCompanionsToHome();
      voiceManager.stop();
      musicEngine.setContext('title', 'sunset');
      set({
        screen: 'title',
        activeDialogue: null,
        activeNodeId: null,
        isMapJournalOpen: false,
        isPauseOpen: false,
        isFlyingKite: false,
        isFishing: false,
        fishingBiteReady: false,
        lastFishCatch: null,
        isLittleLibraryOpen: false,
        isBookStallOpen: false,
        isKitchenOpen: false,
        isPhotoAlbumOpen: false,
        isFridgeNotesOpen: false,
        isNewsstandOpen: false,
        isMailboxOpen: false,
        isTelescopeOpen: false,
        isRtBoardOpen: false,
        melatiProjectorReel: 1,
        melatiProjectorManualOn: false,
        kiraBalloonColor: null,
        vinylPlaying: false,
        kiraToyTrainOn: false,
        workLaptopClosed: false,
        homeStoveLit: false,
        isRidingScooter: false,
        isRidingBicycle: false,
        isFamilyWalkActive: false,
        familyBanter: null,
        activeCulinarySpot: null,
        heldDrink: null,
        isWardrobeOpen: false,
        isGuitarOpen: false,
        isNadiaLetterOpen: false,
        isEpilogueMode: false,
        epilogueCompleted: false,
        interactPrompt: null,
      });
    },

    setCurrentLocation: (loc) => {
      if (get().currentLocation === loc) return;
      set({ currentLocation: loc });
    },

    setInteractPrompt: (prompt) => {
      const prev = get().interactPrompt;
      if (prev?.label === prompt?.label && prev?.sublabel === prompt?.sublabel) return;
      set({ interactPrompt: prompt });
    },

    tickPlayTime: () => {
      if (get().screen === 'playing' && !get().isPauseOpen) {
        set((s) => ({ playTimeSeconds: s.playTimeSeconds + 1 }));
      }
    },

    startDialogue: (dialogueId) => {
      const script = ALL_DIALOGUES[dialogueId];
      if (!script) return;
      const startNode = script.nodes[script.startNodeId];
      if (!startNode) return;

      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
      clearBanterTimers();

      if (script.flashback) {
        sfxEngine.playMemoryChime();
        if (script.flashback.mood === 'rain_melancholy') {
          musicEngine.setContext('park', 'rain_dusk');
        } else if (script.flashback.mood === 'quiet_night' || script.flashback.mood === 'pre_dawn_dream') {
          musicEngine.setContext('rooftop', 'night');
        } else {
          musicEngine.setContext('cafe', 'sunset');
        }
      }

      set((s) => ({
        activeDialogue: script,
        activeNodeId: startNode.id,
        dialogueHistory: [
          ...s.dialogueHistory.slice(-38),
          {
            id: `${startNode.id}_${Date.now()}`,
            speakerName: startNode.speaker,
            accentColor: '#f5c26b',
            text: startNode.text,
          },
        ],
        isMapJournalOpen: false,
        isPauseOpen: false,
        isPhoneOpen: false,
        isPhotoAlbumOpen: false,
        familyBanter: null,
      }));

      if (startNode.onEnter) {
        get().applyEffect(startNode.onEnter);
      }

      voiceManager.speak(startNode.id, startNode.speaker, startNode.text);
    },

    advanceDialogue: () => {
      const { activeDialogue, activeNodeId } = get();
      if (!activeDialogue || !activeNodeId) return;
      const node = activeDialogue.nodes[activeNodeId];
      if (!node) return;
      // Jika ada pilihan, pemain harus klik salah satu pilihan
      if (node.choices && node.choices.length > 0) return;

      const wasFlashback = Boolean(activeDialogue.flashback);
      voiceManager.stop();
      if (node.onEnd) {
        if (node.onEnd.launchDialogueId) {
          const targetId = node.onEnd.launchDialogueId;
          const { launchDialogueId: _omit, ...restEffects } = node.onEnd;
          get().applyEffect(restEffects);
          get().startDialogue(targetId);
          return;
        }
        get().applyEffect(node.onEnd);
      }

      // Evaluasi percabangan kondisional (Gema Pilihan & Ingatan Karakter) sebelum nextNodeId standar
      let resolvedNextId = node.nextNodeId;
      if (node.conditionalNext && node.conditionalNext.length > 0) {
        const curState = get();
        const completedSideCount = Object.values(curState.sideQuests).filter((q) => q.status === 'completed').length;
        const matched = node.conditionalNext.find((branch) => {
          if (branch.requiredFlag && !curState.flags.includes(branch.requiredFlag)) return false;
          if (
            branch.requiredAnyFlags &&
            branch.requiredAnyFlags.length > 0 &&
            !branch.requiredAnyFlags.some((f) => curState.flags.includes(f))
          ) {
            return false;
          }
          if (branch.requiredRepliedPrompt) {
            const actual = curState.repliedPhonePrompts[branch.requiredRepliedPrompt.promptId];
            if (!actual) return false;
            if (branch.requiredRepliedPrompt.optionId && actual !== branch.requiredRepliedPrompt.optionId) {
              return false;
            }
          }
          if (branch.minSideQuests !== undefined && completedSideCount < branch.minSideQuests) return false;
          return true;
        });
        if (matched) {
          resolvedNextId = matched.nextNodeId;
        }
      }

      if (resolvedNextId && activeDialogue.nodes[resolvedNextId]) {
        const nextNode = activeDialogue.nodes[resolvedNextId];
        set((s) => ({
          activeNodeId: nextNode.id,
          dialogueHistory: [
            ...s.dialogueHistory.slice(-38),
            {
              id: `${nextNode.id}_${Date.now()}`,
              speakerName: nextNode.speaker,
              accentColor: '#f5c26b',
              text: nextNode.text,
            },
          ],
        }));
        if (nextNode.onEnter) {
          get().applyEffect(nextNode.onEnter);
        }
        voiceManager.speak(nextNode.id, nextNode.speaker, nextNode.text);
      } else {
        set({ activeDialogue: null, activeNodeId: null });
        if (wasFlashback && get().screen === 'playing') {
          const loc = getLocationAtPosition(playerRuntime.position);
          musicEngine.setContext(loc.musicMood, get().timeOfDay);
        }
        void get().saveCurrentGame(true);
      }
    },

    chooseDialogueOption: (choice) => {
      const { activeDialogue, activeNodeId } = get();
      if (!activeDialogue || !activeNodeId) return;
      const currentNode = activeDialogue.nodes[activeNodeId];
      const wasFlashback = Boolean(activeDialogue.flashback);
      voiceManager.stop();
      sfxEngine.play('interact');
      triggerHaptic(14, get().settings.hapticsEnabled);
      set((s) => ({
        dialogueHistory: [
          ...s.dialogueHistory.slice(-38),
          {
            id: `choice_${choice.id}_${Date.now()}`,
            speakerName: 'damar',
            accentColor: '#fbbf24',
            text: `▸ ${choice.text}`,
            isChoice: true,
          },
        ],
      }));

      if (currentNode?.onEnd) {
        get().applyEffect(currentNode.onEnd);
      }
      if (choice.effects) {
        if (choice.effects.launchDialogueId) {
          const targetId = choice.effects.launchDialogueId;
          const { launchDialogueId: _omit, ...restEffects } = choice.effects;
          get().applyEffect(restEffects);
          get().startDialogue(targetId);
          return;
        }
        get().applyEffect(choice.effects);
      }

      const nextNode = activeDialogue.nodes[choice.nextNodeId];
      if (nextNode) {
        set({ activeNodeId: nextNode.id });
        if (nextNode.onEnter) {
          get().applyEffect(nextNode.onEnter);
        }
        voiceManager.speak(nextNode.id, nextNode.speaker, nextNode.text);
      } else {
        set({ activeDialogue: null, activeNodeId: null });
        if (wasFlashback && get().screen === 'playing') {
          const loc = getLocationAtPosition(playerRuntime.position);
          musicEngine.setContext(loc.musicMood, get().timeOfDay);
        }
        void get().saveCurrentGame(true);
      }
    },

    closeDialogue: () => {
      const curDialogue = get().activeDialogue;
      const wasFlashback = Boolean(curDialogue?.flashback);
      const isInitialPrologue =
        curDialogue?.id === 'prologue_mimpi_0545' && !get().flags.includes('prologue_0545_done');
      voiceManager.stop();

      if (isInitialPrologue) {
        set((st) => ({
          activeDialogue: null,
          activeNodeId: null,
          flags: st.flags.includes('prologue_0545_done') ? st.flags : [...st.flags, 'prologue_0545_done'],
          chapter: 1,
          transitionChapter: 1,
          isTransitionPreview: false,
          screen: 'chapter_transition',
        }));
        void get().saveCurrentGame(true);
        return;
      }

      set({ activeDialogue: null, activeNodeId: null });
      if (wasFlashback && get().screen === 'playing') {
        const loc = getLocationAtPosition(playerRuntime.position);
        musicEngine.setContext(loc.musicMood, get().timeOfDay);
      }
    },

    discoverEasterEgg: (easterEggId) => {
      const def = EASTER_EGGS.find((e) => e.id === easterEggId);
      if (!def) return;
      const already = get().discoveredEasterEggs.includes(easterEggId);
      if (!already) {
        set((state) => ({
          discoveredEasterEggs: [...state.discoveredEasterEggs, easterEggId],
        }));
        get().showToast(`Fragmen Memori ditemukan (${get().discoveredEasterEggs.length}/${EASTER_EGGS.length}): ${def.title}`);
      }
      get().startDialogue(def.dialogueId);
    },

    applyEffect: (effect) => {
      if (!effect) return;
      if (effect.playSfx) {
        sfxEngine.play(effect.playSfx);
      }

      set((state) => {
        const nextEmotions = { ...state.emotions };
        if (effect.kejujuranDiri) nextEmotions.kejujuranDiri += effect.kejujuranDiri;
        if (effect.kehadiranKeluarga) nextEmotions.kehadiranKeluarga += effect.kehadiranKeluarga;
        if (effect.ambisiPelarian) nextEmotions.ambisiPelarian += effect.ambisiPelarian;

        const nextFlags = effect.setFlags
          ? Array.from(new Set([...state.flags, ...effect.setFlags]))
          : state.flags;

        const nextSideQuests = { ...state.sideQuests };
        if (effect.startSideQuest && !nextSideQuests[effect.startSideQuest]) {
          nextSideQuests[effect.startSideQuest] = { status: 'active', stage: 1 };
        }
        if (effect.advanceSideQuest) {
          nextSideQuests[effect.advanceSideQuest.questId] = {
            status: 'active',
            stage: effect.advanceSideQuest.stage,
          };
        }
        if (effect.completeSideQuest) {
          nextSideQuests[effect.completeSideQuest] = { status: 'completed', stage: 99 };
        }

        const nextJournal = [...state.journalEntries];
        if (effect.journalEntry && !nextJournal.some((j) => j.id === effect.journalEntry!.id)) {
          nextJournal.unshift({
            ...effect.journalEntry,
            timestamp: new Date().toISOString(),
          });
        }

        const nextTimeOfDay = effect.setTimeOfDay ?? state.timeOfDay;
        const nextMainStep = effect.advanceMainStep ?? state.mainStepId;
        const nextRainbowUntil =
          state.timeOfDay === 'rain_dusk' && (nextTimeOfDay === 'morning' || nextTimeOfDay === 'sunset')
            ? Date.now() + 120000
            : nextTimeOfDay === 'rain_dusk' || nextTimeOfDay === 'night'
              ? 0
              : state.rainbowActiveUntil;

        return {
          emotions: nextEmotions,
          flags: nextFlags,
          sideQuests: nextSideQuests,
          journalEntries: nextJournal,
          timeOfDay: nextTimeOfDay,
          rainbowActiveUntil: nextRainbowUntil,
          mainStepId: nextMainStep,
          phoneMessage: effect.phoneMessage ?? state.phoneMessage,
        };
      });

      if (effect.teleportPlayer) {
        setRuntimePosition(effect.teleportPlayer.pos, effect.teleportPlayer.rot);
      }

      if (effect.customWaypoint !== undefined) {
        get().setCustomWaypoint(effect.customWaypoint);
      }

      if (effect.toast) {
        get().showToast(effect.toast);
      }

      if (effect.markEpilogueDone) {
        set({ epilogueCompleted: true });
      }

      if (effect.openGuitarConcert) {
        window.setTimeout(() => {
          sfxEngine.playGuitarChord(0);
          get().setGuitarOpen(true);
        }, 120);
      }

      if (effect.openNadiaLetter) {
        window.setTimeout(() => {
          get().setNadiaLetterOpen(true);
        }, 120);
      }

      if (effect.startMorningFamilyWalk) {
        window.setTimeout(() => {
          if (!get().isFamilyWalkActive) {
            get().toggleFamilyWalk();
          }
        }, 180);
      }

      if (effect.triggerInitialChapterOne) {
        const alreadyDone = get().flags.includes('prologue_0545_done');
        set((st) => ({
          flags: st.flags.includes('prologue_0545_done') ? st.flags : [...st.flags, 'prologue_0545_done'],
        }));
        if (!alreadyDone) {
          set({
            chapter: 1,
            transitionChapter: 1,
            isTransitionPreview: false,
            activeDialogue: null,
            activeNodeId: null,
            screen: 'chapter_transition',
          });
          void get().saveCurrentGame(true);
        } else {
          get().showToast('Prolog "Mimpi Pukul 05.45" selesai diputar ulang.');
        }
      }

      if (effect.triggerChapterTransition) {
        const nextChap = effect.triggerChapterTransition;
        set({
          chapter: nextChap,
          transitionChapter: nextChap,
          isTransitionPreview: false,
          activeDialogue: null,
          activeNodeId: null,
          screen: 'chapter_transition',
        });
        void get().saveCurrentGame(true);
      }

      if (effect.triggerEnding) {
        const cur = get();
        const endingId = evaluateEnding({
          emotions: cur.emotions,
          sideQuests: cur.sideQuests,
          discoveredEasterEggs: cur.discoveredEasterEggs,
          flags: cur.flags,
        });
        const allUnlocked = recordGlobalUnlockedEnding(endingId);
        voiceManager.stop();
        musicEngine.setContext('ending', 'night');
        set({
          activeDialogue: null,
          activeNodeId: null,
          activeEnding: endingId,
          unlockedEndings: allUnlocked,
          screen: 'ending',
        });
        void get().saveCurrentGame(true);
      }
    },

    openChapterCardPreview: (chap) => {
      if (document.pointerLockElement) document.exitPointerLock();
      sfxEngine.play('page');
      set({
        transitionChapter: chap,
        isTransitionPreview: true,
        isMapJournalOpen: false,
        screen: 'chapter_transition',
      });
    },

    finishChapterTransition: () => {
      voiceManager.stop();
      set({ screen: 'playing', isTransitionPreview: false });
      const { timeOfDay, currentLocation } = get();
      const mood = getLocationAtPosition(playerRuntime.position).musicMood;
      musicEngine.setContext(mood, timeOfDay);
      void currentLocation;
    },

    toggleMapJournal: (tab) => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue) return;
      if (document.pointerLockElement) document.exitPointerLock();
      sfxEngine.play('page');
      if (s.isMapJournalOpen && (!tab || tab === s.mapJournalTab)) {
        set({ isMapJournalOpen: false });
      } else {
        set({
          isMapJournalOpen: true,
          isPauseOpen: false,
          mapJournalTab: tab ?? s.mapJournalTab,
        });
      }
    },

    closeMapJournal: () => set({ isMapJournalOpen: false }),

    rideOjekToLocation: (locId) => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue) return;
      const hub = OJEK_HUB_DROPOFFS[locId];
      if (!hub) return;

      if (s.isRidingScooter) {
        sfxEngine.setScooterEngine(false, 0);
      }
      setRuntimePosition(hub.pos, hub.rot);

      const locInfo = getLocationAtPosition(hub.pos);
      musicEngine.setContext(locInfo.musicMood, s.timeOfDay);
      sfxEngine.playScooterHorn();
      triggerHaptic([14, 30, 14], s.settings.hapticsEnabled);

      set({
        currentLocation: locInfo.id,
        isSitting: false,
        isFishing: false,
        fishingBiteReady: false,
        isFlyingKite: false,
        isRidingScooter: false,
        isRidingBicycle: false,
        isMapJournalOpen: false,
        isPhoneOpen: false,
        isPauseOpen: false,
        customWaypoint: null,
      });
      s.showToast(hub.driverNote);
    },

    summonScooterNearby: () => {
      const s = get();
      if (s.screen !== 'playing' || s.activeDialogue) return;
      if (s.isRidingScooter) {
        s.showToast('Kamu sedang mengendarai skuter sekarang.');
        return;
      }
      const [px, py, pz] = playerRuntime.position;
      if (py > 2 || isPositionIndoors(px, py, pz)) {
        sfxEngine.play('switch');
        s.showToast('Keluar ke halaman atau trotoar dulu agar skuter bisa diparkirkan di dekatmu.');
        return;
      }
      const yaw = playerRuntime.rotationY;
      const targetX = px + Math.cos(yaw) * 1.85 - Math.sin(yaw) * 1.1;
      const targetZ = pz - Math.sin(yaw) * 1.85 - Math.cos(yaw) * 1.1;
      const safe = resolvePlayerMovement(px, 0.04, pz, targetX, targetZ, true);
      playerRuntime.scooter.pos = [safe[0], 0.04, safe[2]];
      playerRuntime.scooter.yaw = yaw;
      playerRuntime.scooter.speed = 0;
      playerRuntime.scooter.isRiding = false;

      sfxEngine.play('chime');
      triggerHaptic(16, s.settings.hapticsEnabled);
      set({ isMapJournalOpen: false, isPhoneOpen: false });
      s.showToast('Skuter Damar sudah diparkir rapi tepat di dekatmu — tekan [E] untuk mengendarai!');
    },

    closeTopOverlayOrPause: () => {
      const state = get();
      if (state.screen !== 'playing') return false;
      if (state.isCongklakOpen) { state.setCongklakOpen(false); return true; }
      if (state.isTelescopeOpen) { state.setTelescopeOpen(false); return true; }
      if (state.isRtBoardOpen) { state.setRtBoardOpen(false); return true; }
      if (state.isMailboxOpen) { state.setMailboxOpen(false); return true; }
      if (state.isNewsstandOpen) { state.setNewsstandOpen(false); return true; }
      if (state.isFridgeNotesOpen) { state.setFridgeNotesOpen(false); return true; }
      if (state.isPhotoAlbumOpen) { state.setPhotoAlbumOpen(false); return true; }
      if (state.isKitchenOpen) { state.setKitchenOpen(false); return true; }
      if (state.isBookStallOpen) { state.setBookStallOpen(false); return true; }
      if (state.isLittleLibraryOpen) { state.setLittleLibraryOpen(false); return true; }
      if (state.isWardrobeOpen) { state.setWardrobeOpen(false); return true; }
      if (state.activeCulinarySpot) { state.openCulinarySpot(null); return true; }
      if (state.isBagOpen) { state.setBagOpen(false); return true; }
      if (state.isNadiaLetterOpen) { state.setNadiaLetterOpen(false); return true; }
      if (state.isGuitarOpen) { state.setGuitarOpen(false); return true; }
      if (state.isPhoneOpen) { state.closePhone(); return true; }
      if (state.isPhotoMode) { state.setPhotoMode(false); return true; }
      if (state.isZenMode) { state.setZenMode(false); return true; }
      if (state.isQuickGraphicsOpen) { state.setQuickGraphicsOpen(false); return true; }
      if (state.isMapJournalOpen) { state.closeMapJournal(); return true; }
      if (state.isFishing) { state.setFishing(false); return true; }
      if (state.isFlyingKite) { state.setFlyingKite(false); return true; }
      if (state.isPauseOpen) { state.setPauseOpen(false); return true; }
      if (!state.activeDialogue) {
        state.setPauseOpen(true);
        return true;
      }
      return true;
    },

    setPauseOpen: (open) => {
      if (open && document.pointerLockElement) {
        document.exitPointerLock();
      }
      set({ isPauseOpen: open, isMapJournalOpen: false });
    },

    dismissPhoneMessage: () => set({ phoneMessage: null }),

    showToast: (text) => {
      const id = ++toastCounter;
      set({ toast: { id, text } });
      window.setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 4200);
    },

    updateSettings: (partial) => {
      const next = { ...get().settings, ...partial };
      saveLocalSettings(next);
      applyAudioSettings(next);
      set({ settings: next });
    },
  };
});
