import { DialogueScript, LocationId } from '../types/game';

export interface BagItemDef {
  id: string;
  name: string;
  category: 'kenangan' | 'hadiah' | 'misi';
  subtitle: string;
  description: string;
  monologue: string;
  iconType:
    | 'wallet'
    | 'keys'
    | 'pick'
    | 'notebook'
    | 'cassette_1997'
    | 'draft_letter'
    | 'sewing_letter'
    | 'paddy_seed'
    | 'tabebuya_petal'
    | 'recipe_card'
    | 'crayon_boat'
    | 'icecream'
    | 'flower'
    | 'star_fable'
    | 'bookmark'
    | 'tea'
    | 'coffee'
    | 'archive_key'
    | 'sketchbook'
    | 'ginger'
    | 'capo';
  giftTarget?: 'kira' | 'nadia';
  giftDialogueId?: string;
  deliveryTarget?: {
    recipientLabel: string;
    locationId: LocationId;
    pos: [number, number, number];
  };
}

export const ALL_BAG_ITEMS: BagItemDef[] = [
  {
    id: 'item_wallet_photo',
    name: 'Dompet & Foto Kecil Keluarga',
    category: 'kenangan',
    subtitle: 'Selalu di saku kanan Damar',
    description: 'Foto ukuran 3×4 dari ulang tahun kelima Kira. Sudutnya agak lecek karena sering dibuka saat Damar lelah lembur.',
    monologue: 'Setiap kali ruang rapat terasa dingin, foto kecil ini yang mengingatkanku buat siapa sebenarnya aku bertahan.',
    iconType: 'wallet',
  },
  {
    id: 'item_house_keys',
    name: 'Kunci Rumah & Gantungan Bintang',
    category: 'kenangan',
    subtitle: 'Jl. Melati No. 14',
    description: 'Kunci pagar dan pintu depan dengan gantungan bintang plastik kuning buatan tangan Kira.',
    monologue: 'Kata Kira waktu memasangnya: "Biar bintangnya selalu nunjukin jalan pulang buat Ayah."',
    iconType: 'keys',
  },
  {
    id: 'item_guitar_pick',
    name: 'Pick Gitar 2018 ("DP")',
    category: 'kenangan',
    subtitle: 'Dari etalase Toko Musik "Nada Lama"',
    description: 'Pick gitar cokelat tua yang jatuh dari tas gitar lamamu enam tahun lalu dan disimpan rapi oleh Mas Bagas.',
    monologue: 'Tipis, kecil, tapi rasanya seperti menggenggam kembali bagian diriku yang selama ini kutinggalkan di belakang.',
    iconType: 'pick',
  },
  {
    id: 'item_rooftop_notebook',
    name: 'Buku Catatan Lirik "Pulang"',
    category: 'kenangan',
    subtitle: 'Ditemukan di Rooftop Menara Nusantara',
    description: 'Buku catatan bersampul cokelat berisi bait lagu yang pernah Damar tulis untuk Kira sebelum ia lahir.',
    monologue: 'Aku pernah berjanji rumah kami akan selalu punya lagu yang hangat. Belum terlambat untuk menepatinya.',
    iconType: 'notebook',
  },
  {
    id: 'item_kaset_bapak_1997',
    name: 'Kaset Pita C-60 Bapak (1997)',
    category: 'kenangan',
    subtitle: 'Titipan Almarhum Bapak · Stasiun Senja',
    description: 'Kaset analog cokelat transparan bertuliskan spidol biru pudar tangan almarhum Bapak: "Suara Damar Latihan Gitar — Minggu Sore, 16 Nov 1997". Ujung pitanya baru selesai disambung rapi oleh Pak Darman.',
    monologue: 'Empat belas tahun kaset ini menunggu di dalam kaleng biskuit tua Pak Darman. Radio kayu Bapak di dapur rumah pasti masih sanggup memutarnya.',
    iconType: 'cassette_1997',
  },
  {
    id: 'item_midnight_draft',
    name: 'Lembar Draf Pukul 02.14 WIB',
    category: 'kenangan',
    subtitle: 'Dari Laci Bawah Meja Kerja Rumah',
    description: 'Kertas HVS krem lipat empat yang separuh tercetak sebelas bulan lalu pukul dua pagi—kini menjadi saksi keberanian Damar untuk berhenti menyembunyikan kelelahannya.',
    monologue: 'Aku pernah menulis ini dalam gelap karena takut kehilangan diriku sendiri. Sekarang kertas ini tidak lagi tersembunyi di dasar laci.',
    iconType: 'draft_letter',
  },
  {
    id: 'item_mother_letter_2016',
    name: 'Surat Biru & Kancing Kebaya Ibu (2016)',
    category: 'kenangan',
    subtitle: 'Dari Kaleng Biskuit Jahit Almarhumah Ibu',
    description: 'Amplop biru muda bertanggal 3 September 2016 beserta sepasang kancing mutiara kebaya akad milik almarhumah Ibu—berisi pesan agar Damar dan Nadia menjahit rumah tangga dengan dua tangan.',
    monologue: 'Tujuh tahun surat ini bersembunyi di bawah gulungan benang Ibu, menunggu hari ketika aku akhirnya berani berhenti berjalan pincang sendirian.',
    iconType: 'sewing_letter',
  },
  {
    id: 'item_mother_paddy_seed',
    name: 'Kantong Benih Padi Pandanwangi Ibu (2015)',
    category: 'kenangan',
    subtitle: 'Saung Bambu Lembah Sawah Senja',
    description: 'Kantong belacu mungil berisi butir gabah keemasan beraroma pandan dan surat laminasi Oktober 2015 tentang "Ilmu Padi" dari almarhumah Ibu.',
    monologue: '"Padi yang berisi penuh tidak pernah malu merunduk pulang ke arah tanah." Bawa ke pot teras rumah untuk disemai bersama Kira.',
    iconType: 'paddy_seed',
  },
  {
    id: 'item_pressed_tabebuya_2022',
    name: 'Sepasang Kelopak Tabebuya Kering (2022 & 2023)',
    category: 'kenangan',
    subtitle: 'Buku Tamu Paviliun Bambu Teduh Utara',
    description: 'Satu kelopak Tabebuya merah muda dari ulang tahun pernikahan 22 Mei 2022 dan satu kelopak kuning yang diselipkan Nadia bersama Kira pada 22 Mei 2023 saat Damar lembur.',
    monologue: 'Dua tahun kelopak kuning itu menemani kelopak merah mudaku tanpa satu pun keluhan dari Nadia. Aku ingin menyerahkannya langsung ke tangannya.',
    iconType: 'tabebuya_petal',
  },
  {
    id: 'item_turmeric_recipe_card',
    name: 'Kartu Resep Noda Kunyit Ibu & Nadia (2015–2019)',
    category: 'kenangan',
    subtitle: 'Dari Buku Spiral Meja Dapur Jl. Melati',
    description: 'Kartu pembatas takaran Wedang Serai Pandan & Nasi Goreng Kemangi tulisan tangan almarhumah Ibu tahun 2015 dengan catatan pensil Nadia tentang kebun bumbu belakang rumah.',
    monologue: 'Setiap batang serai dan pucuk kemangi di belakang rumah ternyata ditanam Nadia supaya aku tidak pernah kehilangan rasa pelukan Ibu.',
    iconType: 'recipe_card',
  },
  {
    id: 'item_naya_crayon_boat',
    name: 'Gambar Perahu Krayon Naya (2010)',
    category: 'misi',
    subtitle: 'Kotak Barang Temuan Lobi Menara Nusantara',
    description: 'Kertas gambar yang pernah diremas lalu diratakan kembali: perahu krayon biru bertuliskan "UNTUK AYAH — PULANG JAM 8 YA. NAYA 6 THN." Dipungut satpam dari lantai lift pada 14 Maret 2010.',
    monologue: 'Lima belas tahun perahu kecil ini menunggu di kotak barang temuan. Kantor Pos Selatan dekat stasiun bisa mengantarkannya pulang ke Melbourne.',
    iconType: 'crayon_boat',
  },
  {
    id: 'item_gift_kira',
    name: 'Es Krim Stroberi & Cat Air Biru',
    category: 'hadiah',
    subtitle: 'Hadiah Kejutan untuk Kira',
    description: 'Satu set cat air baru lengkap dengan warna biru cerah dan es krim stroberi dalam kantong dingin dari Kios Harmoni.',
    monologue: 'Benda sederhana, tapi aku sudah bisa membayangkan senyum lebar Kira saat melihatnya di rumah nanti.',
    iconType: 'icecream',
    giftTarget: 'kira',
    giftDialogueId: 'gift_kira_watercolor',
  },
  {
    id: 'item_gift_nadia',
    name: 'Setangkai Bunga Melati Senja',
    category: 'hadiah',
    subtitle: 'Hadiah Kecil untuk Nadia',
    description: 'Bunga melati putih wangi dari tepi Taman Kota — bunga kesukaan Nadia sejak pertama kali mereka tinggal di Jl. Melati.',
    monologue: 'Sudah berapa lama sejak terakhir kali aku pulang membawa sesuatu kecil hanya karena teringat Nadia?',
    iconType: 'flower',
    giftTarget: 'nadia',
    giftDialogueId: 'gift_nadia_flower',
  },
  {
    id: 'item_ratna_star_fable',
    name: 'Buklet Dongeng "Perahu Bintang" (1998)',
    category: 'hadiah',
    subtitle: 'Titipan Pak Darman & Mendiang Bu Ratna untuk Kira',
    description: 'Buklet cerita anak tipis bergambar perahu kertas bercahaya di langit malam, dulu sering dibacakan Bu Ratna di kelas SD Kota Lama.',
    monologue: 'Kata Pak Darman, pulang membawa satu dongeng kecil akan membuat suara kita jauh lebih lembut saat menyapa anak di rumah.',
    iconType: 'star_fable',
    giftTarget: 'kira',
    giftDialogueId: 'gift_kira_ratna_fable',
  },
  {
    id: 'item_darman_bookmark',
    name: 'Pembatas Buku Bunga Kering',
    category: 'misi',
    subtitle: 'Milik Pak Darman (Stasiun Senja)',
    description: 'Pembatas buku dengan tulisan tangan mendiang istri Pak Darman yang ditemukan di bawah bangku Taman Danau.',
    monologue: 'Kertas tipis yang menyimpan seluruh cinta dan penyesalan seseorang. Aku harus segera mengembalikannya.',
    iconType: 'bookmark',
    deliveryTarget: {
      recipientLabel: 'Pak Darman di Stasiun Kereta Tua Senja',
      locationId: 'stasiun_tua',
      pos: [76.2, 0.1, -4.0],
    },
  },
  {
    id: 'item_nenek_tea',
    name: 'Teh Melati Hangat',
    category: 'misi',
    subtitle: 'Untuk Nenek Sari (Taman Danau)',
    description: 'Gelas teh melati hangat yang baru diseduh Mbak Lilis dari Kios 24 Jam Harmoni.',
    monologue: 'Masih hangat di telapak tangan. Semoga Nenek Sari suka.',
    iconType: 'tea',
    deliveryTarget: {
      recipientLabel: 'Nenek Sari di Tepi Danau Senja',
      locationId: 'taman_danau',
      pos: [-68.0, 0, -18.0],
    },
  },
  {
    id: 'item_raka_coffee',
    name: 'Kopi Gula Aren Hangat',
    category: 'misi',
    subtitle: 'Untuk Mas Raka (Jembatan Sungai)',
    description: 'Racikan kopi gula aren hangat gratis dari Bima untuk pekerja shift malam di jembatan.',
    monologue: 'Aroma gulanya hangat banget. Pas buat menemani angin malam di atas jembatan.',
    iconType: 'coffee',
    deliveryTarget: {
      recipientLabel: 'Mas Raka di Jembatan Tepi Sungai',
      locationId: 'jembatan_sungai',
      pos: [-48.0, 0.24, -5.0],
    },
  },
  {
    id: 'item_bagas_key',
    name: 'Kunci Kotak Arsip Band 2018',
    category: 'misi',
    subtitle: 'Untuk Mas Bagas ("Nada Lama")',
    description: 'Kunci kuningan kecil yang disimpan Bima selama bertahun-tahun di laci kasir kedainya.',
    monologue: 'Entah kenangan apa yang Bima dan Mas Bagas simpan di balik kunci ini.',
    iconType: 'archive_key',
    deliveryTarget: {
      recipientLabel: 'Mas Bagas di Toko Musik "Nada Lama"',
      locationId: 'toko_musik',
      pos: [-20.0, 0, -17.5],
    },
  },
  {
    id: 'item_lilis_book',
    name: 'Buku Sketsa Ilustrasi',
    category: 'misi',
    subtitle: 'Untuk Adik Mbak Lilis (Kios Harmoni)',
    description: 'Buku sketsa kertas tebal pemberian tulus Pak Darman untuk kado ulang tahun adik Mbak Lilis.',
    monologue: 'Kebaikan di kota ini ternyata menular dari satu tangan ke tangan lain.',
    iconType: 'sketchbook',
    deliveryTarget: {
      recipientLabel: 'Mbak Lilis di Kios 24 Jam Harmoni',
      locationId: 'minimarket',
      pos: [24.0, 0, 15.8],
    },
  },
  {
    id: 'item_slamet_ginger',
    name: 'Bungkusan Jahe Merah Segar',
    category: 'misi',
    subtitle: 'Untuk Pak Slamet (Angkringan Jl. Melati)',
    description: 'Satu kantong jahe merah wangi dari Mbak Lilis untuk rebusan wedang malam di gerobak Pak Slamet.',
    monologue: 'Aromanya pedas hangat. Kebayang nikmatnya wedang jahe malam ini saat hujan turun.',
    iconType: 'ginger',
    deliveryTarget: {
      recipientLabel: 'Pak Slamet di Angkringan Jl. Melati',
      locationId: 'perumahan',
      pos: [-12.8, 0, 40.2],
    },
  },
  {
    id: 'item_ari_capo',
    name: 'Capo Gitar Akustik Cadangan',
    category: 'misi',
    subtitle: 'Untuk Bang Ari (Stasiun Senja)',
    description: 'Capo gitar logam hitam titipan Mas Bagas dari Toko Musik "Nada Lama" untuk Bang Ari di peron stasiun.',
    monologue: 'Gitar di stasiun itu selalu terdengar seperti ucapan selamat datang pulang bagi para pekerja.',
    iconType: 'capo',
    deliveryTarget: {
      recipientLabel: 'Bang Ari di Peron Stasiun Kereta Tua',
      locationId: 'stasiun_tua',
      pos: [79.5, 0.1, 4.5],
    },
  },
];

export const GIFT_DIALOGUES: Record<string, DialogueScript> = {
  gift_kira_watercolor: {
    id: 'gift_kira_watercolor',
    startNodeId: 'gk_1',
    nodes: {
      gk_1: {
        id: 'gk_1',
        speaker: 'damar',
        emotion: 'hangat',
        text: 'Kira, coba tutup mata sebentar... Ayah bawa sesuatu di tas buat kamu.',
        onEnter: { playSfx: 'chime' },
        nextNodeId: 'gk_2',
      },
      gk_2: {
        id: 'gk_2',
        speaker: 'kira',
        emotion: 'ceria',
        text: 'WAAAH!! CAT AIR WARNA BIRU SAMA ES KRIM STROBERI!! Ayah beneran ingat?! Makasih banget, Ayaaah!!',
        nextNodeId: 'gk_3',
      },
      gk_3: {
        id: 'gk_3',
        speaker: 'kira',
        emotion: 'haru',
        text: 'Nanti Kira gambar Ayah lagi ya—kali ini tangan Ayah nggak pegang HP, tapi pegang gitar sama tangan Kira!',
        nextNodeId: 'gk_4',
      },
      gk_4: {
        id: 'gk_4',
        speaker: 'damar_batin',
        emotion: 'haru',
        text: 'Pelukan kecilnya menempel erat di pinggangku. Tidak ada bonus proyek sebesar apa pun yang bisa menandingi tawa ini.',
        onEnd: {
          kehadiranKeluarga: 3,
          kejujuranDiri: 1,
          setFlags: ['gave_gift_kira'],
          journalEntry: {
            id: 'je_gift_kira',
            title: 'Cat Air Biru & Es Krim Stroberi',
            body: 'Aku membawakan cat air biru dan es krim stroberi untuk Kira. Ia berjanji akan menggambar ulang keluarga kami—kali ini tanpa telepon di tanganku.',
            chapter: 1,
          },
          toast: 'Hadiah diberikan kepada Kira! (+Kehadiran Keluarga)',
        },
      },
    },
  },

  gift_nadia_flower: {
    id: 'gift_nadia_flower',
    startNodeId: 'gn_1',
    nodes: {
      gn_1: {
        id: 'gn_1',
        speaker: 'damar',
        emotion: 'hangat',
        text: 'Nad... tadi waktu lewat tepi taman aku lihat melati ini mekar, langsung keingat kamu. Ambil ya.',
        onEnter: { playSfx: 'chime' },
        nextNodeId: 'gn_2',
      },
      gn_2: {
        id: 'gn_2',
        speaker: 'nadia',
        emotion: 'haru',
        text: 'Ya ampun, Mas... Kamu masih ingat bunga kesukaanku waktu kita baru pindah ke Jl. Melati ini?',
        nextNodeId: 'gn_3',
      },
      gn_3: {
        id: 'gn_3',
        speaker: 'nadia',
        emotion: 'hangat',
        text: 'Terima kasih banyak ya, Mas. Kadang hal-hal kecil begini yang bikin semua capekku langsung hilang begitu saja.',
        nextNodeId: 'gn_4',
      },
      gn_4: {
        id: 'gn_4',
        speaker: 'damar_batin',
        emotion: 'hangat',
        text: 'Senyum Nadia yang sudah lama tidak kulihat akhirnya kembali lagi. Aku harus mengingat rasanya momen ini selamanya.',
        onEnd: {
          kehadiranKeluarga: 3,
          kejujuranDiri: 1,
          setFlags: ['gave_gift_nadia'],
          journalEntry: {
            id: 'je_gift_nadia',
            title: 'Setangkai Melati untuk Nadia',
            body: 'Nadia tersenyum hangat menerima setangkai melati dari tepi Taman Kota. Ternyata menjaga cinta tidak pernah butuh hal megah—hanya ingatan yang tulus.',
            chapter: 1,
          },
          toast: 'Hadiah diberikan kepada Nadia! (+Kehadiran Keluarga)',
        },
      },
    },
  },

  gift_kira_ratna_fable: {
    id: 'gift_kira_ratna_fable',
    startNodeId: 'gkr_1',
    nodes: {
      gkr_1: {
        id: 'gkr_1',
        speaker: 'damar',
        emotion: 'hangat',
        text: 'Kira, sini deh sebentar. Kakek Darman di stasiun tadi menitipkan buku dongeng lama tahun sembilan puluh delapan buat kita baca bareng—judulnya "Perahu Bintang".',
        onEnter: { playSfx: 'page' },
        nextNodeId: 'gkr_2',
      },
      gkr_2: {
        id: 'gkr_2',
        speaker: 'kira',
        emotion: 'ceria',
        text: 'WAAAH!! Gambarnya perahu kertas terbang di atas genting rumah waktu malam!! Ayah bacain pakai suara nakhoda bintang ya!!',
        nextNodeId: 'gkr_3',
      },
      gkr_3: {
        id: 'gkr_3',
        speaker: 'nadia',
        emotion: 'hangat',
        text: 'Nadia ikut tersenyum dari dekat kami. "Manis banget bukunya, Mas... kertasnya masih wangi kayu stasiun lama."',
        nextNodeId: 'gkr_4',
      },
      gkr_4: {
        id: 'gkr_4',
        speaker: 'damar_batin',
        emotion: 'haru',
        text: 'Bu Ratna dan Pak Darman benar: selembar cerita kecil yang dibawa pulang ternyata mampu mengubah seluruh malam di rumah ini menjadi pelabuhan yang hangat.',
        onEnd: {
          kehadiranKeluarga: 3,
          kejujuranDiri: 1,
          setFlags: ['gave_kira_ratna_fable'],
          journalEntry: {
            id: 'je_gift_ratna_fable',
            title: 'Membacakan Dongeng "Perahu Bintang" (1998) untuk Kira',
            body: 'Aku membawakan buklet dongeng lawas peninggalan Bu Ratna dari lapak Pak Darman dan membacakannya untuk Kira. Tawa kecilnya memenuhi ruangan—persis seperti pesan Bu Ratna.',
            chapter: 1,
          },
          toast: 'Dongeng "Perahu Bintang" dibacakan bersama Kira! (+Kehadiran Keluarga)',
        },
      },
    },
  },
};
