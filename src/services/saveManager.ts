import { EndingId, GameSettings, GraphicsQuality, SaveSlotData } from '../types/game';
import { detectIsMobileDevice } from '../utils/mobileUtils';
import { deleteCloudSave, fetchCloudSaves, pushCloudSave } from './supabase';

const SLOTS_STORAGE_KEY = 'langkah_pulang_slots_v1';
const SETTINGS_STORAGE_KEY = 'langkah_pulang_settings_v1';
const ENDINGS_STORAGE_KEY = 'langkah_pulang_endings_v1';
const MOBILE_OPT_FLAG_KEY = 'langkah_pulang_mobile_opt_v1';

export const GRAPHICS_PRESETS: Record<
  GraphicsQuality,
  Pick<
    GameSettings,
    | 'graphicsQuality'
    | 'resolutionScale'
    | 'shadowQuality'
    | 'cinematicGlow'
    | 'bloomIntensity'
    | 'waterReflections'
    | 'particleDensity'
    | 'drawDistance'
    | 'districtCulling'
  >
> = {
  potato: {
    graphicsQuality: 'potato',
    resolutionScale: 0.62,
    shadowQuality: 'off',
    cinematicGlow: false,
    bloomIntensity: 0,
    waterReflections: false,
    particleDensity: 'low',
    drawDistance: 'near',
    districtCulling: true,
  },
  low: {
    graphicsQuality: 'low',
    resolutionScale: 0.78,
    shadowQuality: 'off',
    cinematicGlow: false,
    bloomIntensity: 0,
    waterReflections: false,
    particleDensity: 'low',
    drawDistance: 'near',
    districtCulling: true,
  },
  medium: {
    graphicsQuality: 'medium',
    resolutionScale: 1.2,
    shadowQuality: 'soft',
    cinematicGlow: true,
    bloomIntensity: 0.45,
    waterReflections: true,
    particleDensity: 'medium',
    drawDistance: 'medium',
    districtCulling: false,
  },
  high: {
    graphicsQuality: 'high',
    resolutionScale: 1.5,
    shadowQuality: 'sharp',
    cinematicGlow: true,
    bloomIntensity: 0.72,
    waterReflections: true,
    particleDensity: 'high',
    drawDistance: 'far',
    districtCulling: false,
  },
  ultra: {
    graphicsQuality: 'ultra',
    resolutionScale: 2.0,
    shadowQuality: 'sharp',
    cinematicGlow: true,
    bloomIntensity: 0.95,
    waterReflections: true,
    particleDensity: 'high',
    drawDistance: 'far',
    districtCulling: false,
  },
};

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.55,
  voiceVolume: 0.88,
  sfxVolume: 0.72,
  voiceEnabled: true,
  ...GRAPHICS_PRESETS.high,
  showFps: false,
  exposure: 1.08,
  mouseSensitivity: 1.0,
  showWaypoint: true,
  showSubtitles: true,
  showMinimap: true,
  hapticsEnabled: true,
  largeText: false,
  cameraAutoFollow: true,
  autoAdaptiveQuality: true,
};

export function loadLocalSettings(): GameSettings {
  const isMobile = detectIsMobileDevice();
  const baseDefaults: GameSettings = isMobile
    ? {
        ...DEFAULT_SETTINGS,
        ...GRAPHICS_PRESETS.low,
        resolutionScale: 0.78,
        exposure: 1.12,
      }
    : { ...DEFAULT_SETTINGS };

  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      if (isMobile) {
        localStorage.setItem(MOBILE_OPT_FLAG_KEY, '1');
      }
      return baseDefaults;
    }
    const parsed = JSON.parse(raw);
    const merged: GameSettings = { ...baseDefaults, ...parsed };
    if (typeof parsed.districtCulling !== 'boolean') {
      merged.districtCulling =
        isMobile || merged.graphicsQuality === 'low' || merged.graphicsQuality === 'potato';
    }
    if (typeof parsed.showFps !== 'boolean') {
      merged.showFps = false;
    }
    if (typeof merged.mouseSensitivity !== 'number' || Number.isNaN(merged.mouseSensitivity)) {
      merged.mouseSensitivity = 1.0;
    } else {
      merged.mouseSensitivity = Math.max(0.25, Math.min(2.5, merged.mouseSensitivity));
    }

    // Migrasi otomatis satu kali untuk pemain HP lama agar langsung ringan & bebas lag
    if (isMobile && !localStorage.getItem(MOBILE_OPT_FLAG_KEY)) {
      localStorage.setItem(MOBILE_OPT_FLAG_KEY, '1');
      if (merged.graphicsQuality === 'high' || merged.graphicsQuality === 'ultra') {
        const optimized: GameSettings = {
          ...merged,
          ...GRAPHICS_PRESETS.low,
          resolutionScale: 0.78,
          exposure: 1.12,
        };
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(optimized));
        return optimized;
      }
    }

    return merged;
  } catch {
    return baseDefaults;
  }
}

export function loadLocalSlots(): Record<string, SaveSlotData> {
  try {
    const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Menulis seluruh slot ke `localStorage` dengan pengaman kuota otomatis (`QuotaExceededError`).
 * Bila total base64 `playerPhotos` lintas 3 slot melebihi batas ~5 MB browser / Android WebView,
 * foto tertua dirampingkan bertahap (slot tidak aktif lebih dulu, baru slot aktif) agar progres cerita,
 * jurnal, pilihan dialog, dan misi sampingan TIDAK PERNAH gagal tersimpan!
 */
function writeSlotsWithQuotaFallback(
  slotsMap: Record<string, SaveSlotData>,
  prioritySlotId?: string,
): {
  ok: boolean;
  trimmedPhotos: boolean;
  slots: Record<string, SaveSlotData>;
} {
  try {
    localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(slotsMap));
    return { ok: true, trimmedPhotos: false, slots: slotsMap };
  } catch {
    // Lanjut ke pemangkasan foto bertahap
  }

  const working: Record<string, SaveSlotData> = {};
  for (const [sid, data] of Object.entries(slotsMap)) {
    if (data && typeof data === 'object') {
      working[sid] = {
        ...data,
        playerPhotos: Array.isArray(data.playerPhotos) ? [...data.playerPhotos] : undefined,
      };
    }
  }

  // Tahap 1: Rampingkan foto pada slot lain (non-aktif) terlebih dahulu: 4 -> 2 -> 0
  const inactiveCaps = [4, 2, 0];
  for (const cap of inactiveCaps) {
    let changed = false;
    for (const [sid, data] of Object.entries(working)) {
      if (prioritySlotId && sid === prioritySlotId) continue;
      if (data.playerPhotos && data.playerPhotos.length > cap) {
        data.playerPhotos = cap > 0 ? data.playerPhotos.slice(0, cap) : [];
        changed = true;
      }
    }
    if (changed) {
      try {
        localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(working));
        return { ok: true, trimmedPhotos: true, slots: working };
      } catch {
        // Coba batas berikutnya
      }
    }
  }

  // Tahap 2: Bila masih penuh, rampingkan foto tertua pada slot aktif secara bertahap: 6 -> 4 -> 2 -> 0
  if (prioritySlotId && working[prioritySlotId]) {
    const activeCaps = [6, 4, 2, 0];
    for (const cap of activeCaps) {
      const cur = working[prioritySlotId];
      if (cur.playerPhotos && cur.playerPhotos.length > cap) {
        cur.playerPhotos = cap > 0 ? cur.playerPhotos.slice(0, cap) : [];
        try {
          localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(working));
          return { ok: true, trimmedPhotos: true, slots: working };
        } catch {
          // Coba batas berikutnya
        }
      }
    }
  }

  // Tahap 3: Cadangan terakhir tanpa foto base64 sama sekali demi menyelamatkan 100% progres cerita
  for (const data of Object.values(working)) {
    if (data.playerPhotos && data.playerPhotos.length > 0) {
      data.playerPhotos = [];
    }
  }
  try {
    localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(working));
    return { ok: true, trimmedPhotos: true, slots: working };
  } catch {
    return { ok: false, trimmedPhotos: false, slots: slotsMap };
  }
}

export function saveLocalSettings(settings: GameSettings): void {
  const payload = JSON.stringify(settings);
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, payload);
  } catch {
    // Bila kuota penuh karena galeri foto, rapikan foto lama lalu simpan ulang pengaturan
    writeSlotsWithQuotaFallback(loadLocalSlots());
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, payload);
    } catch {
      // Abaikan bila mode privat mengunci penuh storage
    }
  }
}

export function loadGlobalUnlockedEndings(): EndingId[] {
  try {
    const raw = localStorage.getItem(ENDINGS_STORAGE_KEY);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export function recordGlobalUnlockedEnding(endingId: EndingId): EndingId[] {
  const existing = loadGlobalUnlockedEndings();
  if (!existing.includes(endingId)) {
    existing.push(endingId);
    const payload = JSON.stringify(existing);
    try {
      localStorage.setItem(ENDINGS_STORAGE_KEY, payload);
    } catch {
      writeSlotsWithQuotaFallback(loadLocalSlots());
      try {
        localStorage.setItem(ENDINGS_STORAGE_KEY, payload);
      } catch {
        // Abaikan
      }
    }
  }
  return existing;
}

export async function saveSlotData(slot: SaveSlotData): Promise<{
  localOk: boolean;
  cloudSynced: boolean;
  trimmedPhotos: boolean;
  persistedSlot: SaveSlotData;
}> {
  let localOk = false;
  let trimmedPhotos = false;
  let persistedSlot: SaveSlotData = slot;

  try {
    const all = loadLocalSlots();
    all[slot.slotId] = slot;
    const writeRes = writeSlotsWithQuotaFallback(all, slot.slotId);
    localOk = writeRes.ok;
    trimmedPhotos = writeRes.trimmedPhotos;
    persistedSlot = writeRes.slots[slot.slotId] ?? slot;
  } catch {
    localOk = false;
  }

  // Kirim payload ringkas ke Cloud (tanpa base64 foto lokal agar sinkronisasi awan super-cepat & hemat kuota)
  const cloudPayload: SaveSlotData = { ...persistedSlot, playerPhotos: undefined };
  const cloudSynced = await pushCloudSave(cloudPayload);
  return { localOk, cloudSynced, trimmedPhotos, persistedSlot };
}

export async function deleteSlotData(slotId: string): Promise<void> {
  try {
    const all = loadLocalSlots();
    delete all[slotId];
    localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Abaikan
  }
  await deleteCloudSave(slotId);
}

/**
 * Menggabungkan save lokal dan cloud dengan memilih timestamp terbaru per slot.
 */
export async function syncAndLoadAllSlots(): Promise<Record<string, SaveSlotData>> {
  const cloudList = await fetchCloudSaves();
  // Baca arsip lokal SETELAH respons awan tiba agar save yang terjadi selama menunggu jaringan tidak tertimpa
  const local = loadLocalSlots();

  if (cloudList.length === 0) return local;

  const merged: Record<string, SaveSlotData> = { ...local };
  for (const cloudSlot of cloudList) {
    const existing = merged[cloudSlot.slotId];
    if (!existing || new Date(cloudSlot.updatedAt).getTime() > new Date(existing.updatedAt).getTime()) {
      merged[cloudSlot.slotId] = {
        ...cloudSlot,
        playerPhotos: cloudSlot.playerPhotos ?? existing?.playerPhotos,
      };
    }
    cloudSlot.unlockedEndings?.forEach((e) => recordGlobalUnlockedEnding(e));
  }

  const writeRes = writeSlotsWithQuotaFallback(merged);
  return writeRes.ok ? writeRes.slots : merged;
}

export function createFreshSaveSlot(slotId: string, journalName: string): SaveSlotData {
  const cleanName = journalName.trim() || 'Catatan Langkahku';
  const now = new Date().toISOString();
  return {
    slotId,
    journalName: cleanName,
    updatedAt: now,
    playTimeSeconds: 0,
    chapter: 1,
    timeOfDay: 'morning',
    mainStepId: 'ch1_1_sarapan',
    playerPosition: [-19.5, 0.08, 67.5],
    playerRotation: Math.PI,
    emotions: {
      kejujuranDiri: 0,
      kehadiranKeluarga: 0,
      ambisiPelarian: 0,
    },
    flags: [],
    sideQuests: {},
    discoveredEasterEggs: [],
    journalEntries: [
      {
        id: 'je_prologue',
        title: 'Catatan Awal — Jl. Melati No. 14',
        body: 'Pagi kembali datang. Aroma kopi Nadia dan tawa kecil Kira terdengar dari meja makan. Entah sejak kapan aku merasa hariku berjalan terlalu cepat, tapi hari ini aku ingin mencoba berjalan dengan lebih sadar.',
        chapter: 1,
        timestamp: now,
      },
    ],
    unlockedEndings: loadGlobalUnlockedEndings(),
  };
}

export interface LocalBackupBundle {
  app: 'LANGKAH_PULANG';
  version: 1;
  exportedAt: string;
  slots: Record<string, SaveSlotData>;
  unlockedEndings: EndingId[];
  settings: GameSettings;
}

/**
 * Mengunduh seluruh slot save lokal, akhir cerita terbuka, dan pengaturan ke berkas `.json`
 * agar pemain Play Store / PWA tetap aman 100% saat ganti HP atau membersihkan data browser tanpa akun cloud.
 */
export function triggerLocalBackupDownload(): boolean {
  try {
    const bundle: LocalBackupBundle = {
      app: 'LANGKAH_PULANG',
      version: 1,
      exportedAt: new Date().toISOString(),
      slots: loadLocalSlots(),
      unlockedEndings: loadGlobalUnlockedEndings(),
      settings: loadLocalSettings(),
    };
    const json = JSON.stringify(bundle, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dateTag = bundle.exportedAt.slice(0, 10);
    const a = document.createElement('a');
    a.href = url;
    a.download = `langkah-pulang-cadangan-${dateTag}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

/**
 * Memulihkan berkas cadangan `.json` ke penyimpanan lokal dengan penggabungan aman per slot.
 */
export function importLocalBackupJson(rawText: string): {
  ok: boolean;
  importedCount: number;
  message: string;
} {
  try {
    const parsed = JSON.parse(rawText) as Partial<LocalBackupBundle> & Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, importedCount: 0, message: 'Format berkas cadangan tidak dikenali.' };
    }

    const incomingSlots = (
      parsed.app === 'LANGKAH_PULANG' && parsed.slots && typeof parsed.slots === 'object'
        ? parsed.slots
        : parsed.slot_1 || parsed.slot_2 || parsed.slot_3
          ? (parsed as unknown as Record<string, SaveSlotData>)
          : null
    ) as Record<string, SaveSlotData> | null;

    if (!incomingSlots) {
      return { ok: false, importedCount: 0, message: 'Berkas bukan cadangan arsip Langkah Pulang.' };
    }

    const validSlotIds = ['slot_1', 'slot_2', 'slot_3'];
    const mergedSlots = { ...loadLocalSlots() };
    let importedCount = 0;

    for (const sid of validSlotIds) {
      const candidate = incomingSlots[sid];
      if (candidate && typeof candidate === 'object' && candidate.slotId) {
        mergedSlots[sid] = {
          ...candidate,
          slotId: sid,
          journalName: String(candidate.journalName || 'Catatan Langkahku').slice(0, 48),
          updatedAt: candidate.updatedAt || new Date().toISOString(),
        };
        importedCount += 1;
      }
    }

    const writeRes = writeSlotsWithQuotaFallback(mergedSlots);
    if (!writeRes.ok) {
      return {
        ok: false,
        importedCount: 0,
        message: 'Penyimpanan lokal penuh—kosongkan sebagian ruang browser lalu coba lagi.',
      };
    }

    const validEndings: EndingId[] = ['good', 'true', 'bad', 'secret'];
    if (Array.isArray(parsed.unlockedEndings)) {
      for (const eid of parsed.unlockedEndings) {
        if (validEndings.includes(eid as EndingId)) {
          recordGlobalUnlockedEnding(eid as EndingId);
        }
      }
    }

    return {
      ok: true,
      importedCount,
      message:
        importedCount > 0
          ? `Cadangan berhasil dipulihkan (${importedCount} slot arsip siap dilanjutkan)!`
          : 'Cadangan dipulihkan (akhir cerita disinkronkan).',
    };
  } catch {
    return { ok: false, importedCount: 0, message: 'Berkas .json rusak atau tidak valid.' };
  }
}
