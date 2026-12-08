import { ChapterNumber, EndingId, PlayerPhoto, SideQuestProgress } from '../types/game';

export interface JourneyMilestone {
  id: string;
  title: string;
  description: string;
  category: 'Cerita' | 'Keluarga' | 'Eksplorasi' | 'Musik';
  unlocked: boolean;
}

export interface MilestoneEvalInput {
  chapter: ChapterNumber;
  flags: string[];
  sideQuests: Record<string, SideQuestProgress>;
  discoveredEasterEggs: string[];
  unlockedEndings: EndingId[];
  playerPhotos: PlayerPhoto[];
  stepCount: number;
  paperBoatsLaunched: number;
  homeStoveLit: boolean;
}

/**
 * 12 Pencapaian Hangat ("Jejak Langkah") tanpa tekanan waktu—dirancang agar pemain
 * menikmati berbagai sisi Kota Senja secara alami layaknya game petualangan naratif Play Store.
 */
export function evaluateJourneyMilestones(input: MilestoneEvalInput): JourneyMilestone[] {
  const completedQuests = Object.values(input.sideQuests).filter((q) => q.status === 'completed').length;

  return [
    {
      id: 'ms_ch1',
      title: 'Langkah Pagi dari Jl. Melati',
      description: 'Menyelesaikan Bab I dan melangkah memasuki senja Kota Senja.',
      category: 'Cerita',
      unlocked: input.chapter >= 2 || input.unlockedEndings.length > 0,
    },
    {
      id: 'ms_ch2',
      title: 'Menembus Hujan di Jembatan',
      description: 'Melewati sore berhujan Bab II dan mendengar suara jujur dari rumah.',
      category: 'Cerita',
      unlocked: input.chapter >= 3 || input.unlockedEndings.length > 0,
    },
    {
      id: 'ms_ending',
      title: 'Pulang dengan Hati Utuh',
      description: 'Membuka akhir perjalanan cerita Damar bersama Nadia dan Kira.',
      category: 'Cerita',
      unlocked: input.unlockedEndings.includes('true') || input.unlockedEndings.includes('secret'),
    },
    {
      id: 'ms_track4',
      title: 'Konser Kecil Ruang Tamu',
      description: 'Menuntaskan petikan lagu gitar akustik "Track 4 — Pulang".',
      category: 'Musik',
      unlocked: input.flags.includes('played_track4_concert') || input.flags.includes('played_guitar_home'),
    },
    {
      id: 'ms_bima25',
      title: 'Lampu di Beranda Sahabat',
      description: 'Menghidupkan kembali lagu persahabatan "Umur Dua Puluh Lima" bersama Bima.',
      category: 'Musik',
      unlocked: input.flags.includes('played_bima_25_song') || input.flags.includes('bima_sang_bridge_together'),
    },
    {
      id: 'ms_kitchen',
      title: 'Kehangatan Dapur Rumah',
      description: 'Menyeduh teh atau memasak hidangan hangat di Dapur Jl. Melati No. 14.',
      category: 'Keluarga',
      unlocked:
        input.homeStoveLit ||
        input.flags.includes('read_turmeric_recipe_book') ||
        input.flags.some((f) => f.startsWith('cooked_')),
    },
    {
      id: 'ms_congklak_sketch',
      title: 'Waktu Bermain Bersama Kira',
      description: 'Bermain Congklak, menggambar bintang, membacakan dongeng, atau memberikan kejutan kecil untuk Kira.',
      category: 'Keluarga',
      unlocked:
        input.flags.includes('played_home_congklak') ||
        input.flags.includes('drew_with_kira_corner') ||
        input.flags.includes('gave_gift_kira') ||
        input.flags.includes('gave_kira_ratna_fable'),
    },
    {
      id: 'ms_neighbors',
      title: 'Pendengar Sudut Kota',
      description: 'Membantu dan mendengarkan minimal 4 kisah warga sekitar Kota Senja.',
      category: 'Eksplorasi',
      unlocked: completedQuests >= 4,
    },
    {
      id: 'ms_memories',
      title: 'Penjaga Fragmen Kenangan',
      description: 'Menemukan minimal 6 fragmen memori tersembunyi di penjuru kota.',
      category: 'Eksplorasi',
      unlocked: input.discoveredEasterEggs.length >= 6,
    },
    {
      id: 'ms_waterside',
      title: 'Jeda di Tepi Air',
      description: 'Rebahan di hammock barat Danau Senja, memancing santai, atau melayarkan perahu kertas & lentera air.',
      category: 'Eksplorasi',
      unlocked:
        input.flags.includes('relaxed_west_lake_hammock') ||
        input.flags.includes('launched_paper_boat') ||
        input.flags.includes('launched_water_lantern') ||
        input.paperBoatsLaunched > 0 ||
        input.flags.includes('fed_koi_lake'),
    },
    {
      id: 'ms_photographer',
      title: 'Bingkai Senja Abadi',
      description: 'Mengabadikan minimal 1 tangkapan layar di Mode Foto Sinematik [P].',
      category: 'Eksplorasi',
      unlocked: input.playerPhotos.length >= 1,
    },
    {
      id: 'ms_1000_steps',
      title: 'Seribu Langkah Pulang',
      description: 'Melangkah minimal 1.000 langkah menyusuri jalanan, taman, dan perumahan.',
      category: 'Eksplorasi',
      unlocked: input.stepCount >= 1000,
    },
  ];
}
