import { LocationId, TimeOfDay } from '../types/game';

export interface FamilyBanterLine {
  speaker: 'nadia' | 'kira' | 'damar';
  text: string;
}

export interface LocationBanterEntry {
  id: string;
  location: LocationId;
  lines: FamilyBanterLine[];
}

export interface SpotBanterEntry {
  id: string;
  x: number;
  z: number;
  radius: number;
  lines: FamilyBanterLine[];
}

/**
 * Obrolan spontan hangat Nadia & Kira saat berjalan sore bersama Damar di tiap zona kota.
 */
export const LOCATION_FAMILY_BANTERS: LocationBanterEntry[] = [
  {
    id: 'fw_taman_1',
    location: 'taman_danau',
    lines: [
      { speaker: 'kira', text: 'Ayah! Lihat air danaunya gerak-gerak kena angin! Kita bikin perahu kertas di dermaga yuk!' },
      { speaker: 'nadia', text: 'Pelan-pelan jalannya ya, Sayang, jangan lari terlalu dekat tepi air.' },
    ],
  },
  {
    id: 'fw_taman_2',
    location: 'taman_danau',
    lines: [
      { speaker: 'nadia', text: 'Mas, ingat nggak? Dulu sebelum Kira lahir, hampir tiap Minggu sore kita duduk di bangku taman ini.' },
      { speaker: 'damar', text: 'Ingat banget, Nad. Ternyata jauh lebih hangat lagi sekarang kita bertiga di sini.' },
    ],
  },
  {
    id: 'fw_jembatan_1',
    location: 'jembatan_sungai',
    lines: [
      { speaker: 'kira', text: 'Waaah, lampu-lampunya mantul di air sungai kayak bintang jatuh, Yah!' },
      { speaker: 'nadia', text: 'Cantik ya, Nak... Dulu Ayah sama Bunda pernah pasang gembok kecil di pagar jembatan ini lho.' },
    ],
  },
  {
    id: 'fw_kedai_1',
    location: 'kedai_bima',
    lines: [
      { speaker: 'kira', text: 'Mmm, wangi cokelat sama roti panggang dari kedai Om Bima enak banget!' },
      { speaker: 'nadia', text: 'Mas, kalau kamu mau mampir duduk sebentar atau petik gitar di dalam, kami temani kok.' },
    ],
  },
  {
    id: 'fw_stasiun_1',
    location: 'stasiun_tua',
    lines: [
      { speaker: 'kira', text: 'Ayah, nanti kalau keretanya lewat kita dadah-dadah bareng ke masinisnya ya!' },
      { speaker: 'nadia', text: 'Suara stasiun lama selalu bikin hati tenang ya, Mas... kayak semua orang akhirnya pulang.' },
    ],
  },
  {
    id: 'fw_musik_1',
    location: 'toko_musik',
    lines: [
      { speaker: 'kira', text: 'Gitar di kaca toko Om Bagas keren banget! Nanti malam Ayah ajarin Kira main satu lagu lagi ya!' },
      { speaker: 'nadia', text: 'Tuh dengar, Mas. Penggemar nomor satumu udah pesan konser di ruang tamu.' },
    ],
  },
  {
    id: 'fw_minimarket_1',
    location: 'minimarket',
    lines: [
      { speaker: 'kira', text: 'Yah... itu Kios Harmoni kan? Di dalamnya ada es krim stroberi sama cat air biru lho...' },
      { speaker: 'nadia', text: 'Haha, kode keras banget sih anak Bunda yang satu ini.' },
    ],
  },
  {
    id: 'fw_perkantoran_1',
    location: 'perkantoran',
    lines: [
      { speaker: 'kira', text: 'Gedung kantor Ayah tinggi banget sampai lehernya Kira pegal lihat ke atas!' },
      { speaker: 'nadia', text: 'Terima kasih ya Mas udah kerja keras buat kami... tapi sekarang waktunya santai dulu, oke?' },
    ],
  },
  {
    id: 'fw_rooftop_1',
    location: 'rooftop',
    lines: [
      { speaker: 'kira', text: 'WHOAAA!! Semua mobil di bawah kelihatan kecil kayak mainan, Ayah!!' },
      { speaker: 'nadia', text: 'Pemandangannya indah banget, Mas... Tapi tetap aja, lampu rumah kita di selatan paling bikin rindu.' },
    ],
  },
  {
    id: 'fw_perumahan_1',
    location: 'perumahan',
    lines: [
      { speaker: 'nadia', text: 'Enak ya jalan santai di gang sendiri begini, nggak perlu buru-buru lihat jam.' },
      { speaker: 'kira', text: 'Iya! Sambil cari kucing oranye "Sore" buat dikasih makan!' },
    ],
  },
  {
    id: 'fw_rumah_1',
    location: 'rumah_damar',
    lines: [
      { speaker: 'nadia', text: 'Rumah Jl. Melati nomor empat belas... selalu terasa paling nyaman kalau pulangnya barengan begini.' },
    ],
  },
];

/**
 * Obrolan khusus saat melewati sudut spesial kota (Angkringan Pak Slamet, Kucing Sore).
 */
export const SPOT_FAMILY_BANTERS: SpotBanterEntry[] = [
  {
    id: 'fw_spot_angkringan',
    x: -14.5,
    z: 40.0,
    radius: 8.5,
    lines: [
      { speaker: 'nadia', text: 'Wah, angkringan Pak Slamet sudah buka! Wangi wedang jahenya sampai sini, Mas.' },
      { speaker: 'kira', text: 'Kira mau sate telur puyuh sama teh hangat, Yah!' },
    ],
  },
  {
    id: 'fw_spot_cat',
    x: 9.5,
    z: 56.5,
    radius: 7.5,
    lines: [
      { speaker: 'kira', text: 'Ayah! Bunda! Itu kucing oranye "Sore"! Ayo kita elus sama kasih camilan!' },
    ],
  },
  {
    id: 'fw_spot_martabak_lampion',
    x: -38.0,
    z: 22.5,
    radius: 10.5,
    lines: [
      { speaker: 'kira', text: 'Waaah!! Lampu lampion tepi sungainya cantik banget, Yah! Eh, bau martabak cokelat keju juga wangi banget!' },
      { speaker: 'nadia', text: 'Gerobak martabak sama kacang rebus Bang Udin sudah ngebul tuh, Mas. Kita mampir jajan sambil duduk di tepi sungai yuk?' },
    ],
  },
  {
    id: 'fw_spot_ne_sundial',
    x: 80.5,
    z: -40.5,
    radius: 9.5,
    lines: [
      { speaker: 'kira', text: 'Ayah! Bunda! Lihat atap kacanya warna-warni kayak pelangi, terus ada jam emas yang pakai bayangan matahari!' },
      { speaker: 'nadia', text: 'Tenang banget ya pelataran utara stasiun ini, Mas... tulisan di jam mataharinya manis sekali.' },
    ],
  },
  {
    id: 'fw_spot_se_train_lookout',
    x: 78.5,
    z: 62.0,
    radius: 9.5,
    lines: [
      { speaker: 'kira', text: 'WAAAH!! Gardu kayunya menghadap langsung ke rel kereta, Ayah!! Kalau keretanya lewat sini kita dadah-dadah ya!!' },
      { speaker: 'nadia', text: 'Pot anggrek bulan gantungnya terawat banget ya, Mas... adem sekali duduk sore-sore di ujung tenggara kompleks ini.' },
    ],
  },
  {
    id: 'fw_spot_sw_paddy_granary',
    x: -97.5,
    z: 62.5,
    radius: 9.5,
    lines: [
      { speaker: 'kira', text: 'Ayah! Bunda! Di ujung sawah ini ada rumah padi kecil, perahu kayu penumbuk beras, sama ikat padi emas yang digantung!' },
      { speaker: 'nadia', text: 'Itu namanya lesung kayu sama bale lumbung padi, Sayang. Dulu di kampung nenek, bunyi ketukan lesung sore-sore itu tandanya satu desa sedang syukuran panen.' },
    ],
  },
  {
    id: 'fw_spot_nw_wind_gazebo',
    x: -100.5,
    z: -54.5,
    radius: 9.5,
    lines: [
      { speaker: 'kira', text: 'Kling-klung-kling!! Dengar deh Ayah, bambu gantungnya bunyi sendiri ditiup angin danau! Terus batunya geli-geli enak di telapak kaki!' },
      { speaker: 'nadia', text: 'Jalur batu refleksi sama lonceng bambu wulung di bawah pohon cemara ini bikin napas lega banget ya, Mas. Kelihatan seluruh Danau Senja dari sini.' },
    ],
  },
  {
    id: 'fw_spot_south_melati_hydroponic',
    x: 27.5,
    z: 81.5,
    radius: 8.5,
    lines: [
      { speaker: 'kira', text: 'Waaah!! Di belakang rumah warga ada kolam ikan oranye sama sayur yang tumbuh di dalam pipa putih tanpa tanah, Ayah!! Ayo kita kasih makan ikannya!' },
      { speaker: 'nadia', text: 'Subur banget pakcoy hidroponik sama kolam ikan nila RT 04 ini ya, Mas. Minggu lalu Bu Wati sempat bagi seikat selada segar dari sini ke dapur kita.' },
    ],
  },
  {
    id: 'fw_spot_north_courtyard_angklung',
    x: 33.5,
    z: -53.5,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'Klung-klung-klang!! Ayah! Bunda! Di belakang gedung kantor Ayah ternyata ada angklung bambu gantung sama kolam bunga teratai merah muda!!' },
      { speaker: 'nadia', text: 'Ya ampun, Mas... selama ini kamu lembur di gedung depan, padahal di pelataran utaranya ada taman seteduh ini. Lain kali kalau kepalamu penat, turun sebentar ke sini ya.' },
    ],
  },
  {
    id: 'fw_spot_se_pottery_pavilion',
    x: 62.5,
    z: 77.0,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'Waaah!! Ayah! Bunda! Di saung genteng merah ini ada meja bulat buat muter tanah liat basah sama teko kendi cokelat yang lucu-lucu!!' },
      { speaker: 'nadia', text: 'Wangi tanah liat terakotanya nenangin banget ya, Mas... jadi ingat air minum dari kendi tanah liat di meja makan almarhumah Nenek yang selalu adem tanpa es.' },
    ],
  },
  {
    id: 'fw_spot_north_river_batik',
    x: -61.2,
    z: -53.0,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'Ayah! Bunda! Lihat kain panjang warna biru tua sama oranye awannya terbang-terbang ditiup angin sungai!! Terus ada teko tembaga mungil buat gambar lilin!' },
      { speaker: 'nadia', text: 'Itu canting batik sama motif Kawung dan Mega Mendung, Sayang. Harum lilin malam lebah di tepi Sungai Utara ini bikin hati adem banget ya, Mas.' },
    ],
  },
  {
    id: 'fw_spot_coconut_stall',
    x: -83.5,
    z: -9.8,
    radius: 9.0,
    lines: [
      { speaker: 'nadia', text: 'Eh, ada lapak es kelapa muda Pak Hasan di tepi danau! Duduk di bawah payungnya kelihatan adem banget, Mas.' },
      { speaker: 'kira', text: 'Kira mau es kelapa pakai sedotan panjang dong, Ayah!!' },
    ],
  },
  {
    id: 'fw_spot_bakso_cart',
    x: -26.8,
    z: 47.8,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'TING-TING-TING!! Ayah dengar nggak?! Ada gerobak bakso Mas Agung di dekat rumah kita!' },
      { speaker: 'nadia', text: 'Wah, pas banget nih, Mas! Kuah bakso hangat sore-sore begini pasti enak banget.' },
    ],
  },
  {
    id: 'fw_spot_sate_cart',
    x: 13.4,
    z: 29.5,
    radius: 9.5,
    lines: [
      { speaker: 'nadia', text: 'Mmm, wangi asap sate ayam Madura Cak Mat sampai ke seberang jalan, Mas!' },
      { speaker: 'kira', text: 'Ayah, Kira mau sate ayam pakai kecap manis sama lontong dong!' },
    ],
  },
  {
    id: 'fw_spot_dawet_cart',
    x: 42.8,
    z: -13.6,
    radius: 9.0,
    lines: [
      { speaker: 'nadia', text: 'Eh, ada gerobak Es Dawet Ayu Pak Darmo di depan Menara Nusantara! Segar banget kayaknya, Mas.' },
      { speaker: 'kira', text: 'Kira mau es cendol hijau yang ada gulanya manis-manis itu, Yah!' },
    ],
  },
  {
    id: 'fw_spot_south_river_deck',
    x: -39.4,
    z: 68.5,
    radius: 8.5,
    lines: [
      { speaker: 'nadia', text: 'Nyaman banget ya Mas ada dermaga bambu kecil dekat rumah kita... bisa lihat hamparan Sawah Senja dari seberang air.' },
      { speaker: 'kira', text: 'Ayah! Ayo kita hanyutkan lentera teratai kertas di Sungai Selatan bareng-bareng!' },
    ],
  },
  {
    id: 'fw_spot_east_melati_gazebo',
    x: 44.5,
    z: 74.2,
    radius: 8.5,
    lines: [
      { speaker: 'nadia', text: 'Dengar deh Mas, suara gemericik pancuran bambu di belakang Mushola Al-Ikhlas ini bikin pikiran langsung adem.' },
      { speaker: 'kira', text: 'Air pancurannya jernih banget, Bunda! Pendoponya juga teduh kayak rumah nenek!' },
    ],
  },
  {
    id: 'fw_spot_sw_bougainvillea',
    x: -88.5,
    z: 29.5,
    radius: 8.5,
    lines: [
      { speaker: 'kira', text: 'Waaah bunga kertas merah mudanya rimbun banget di atas kepala kita, Bunda!!' },
      { speaker: 'nadia', text: 'Pergola Bougenville ini manis banget buat duduk baca puisi sebentar ya, Mas.' },
    ],
  },
  {
    id: 'fw_spot_west_boardwalk',
    x: -99.8,
    z: -26.5,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'Ayah! Ada ayunan kain hammock di tepi barat danau!! Kira mau ikut goyang-goyang pelan!' },
      { speaker: 'nadia', text: 'Dari selasar barat ini, pantulan langit di Danau Senja kelihatan utuh banget ya, Mas.' },
    ],
  },
  {
    id: 'fw_spot_heritage_loco',
    x: 79.5,
    z: 35.5,
    radius: 9.0,
    lines: [
      { speaker: 'kira', text: 'WHOAAA roda kereta besinya gede banget, Ayah!! Ada burung merpati sama lonceng kuningan juga!' },
      { speaker: 'nadia', text: 'Roda lokomotif tahun 1928... keren ya Mas stasiun kota kita masih merawat taman sejarah seteduh ini.' },
    ],
  },
  {
    id: 'fw_spot_north_clock_plaza',
    x: 5.0,
    z: -48.5,
    radius: 9.5,
    lines: [
      { speaker: 'nadia', text: 'Lihat deh Mas, jarum Tugu Jam Bundaran Utara sama etalase buku Pustaka Senja rasanya klasik banget.' },
      { speaker: 'kira', text: 'Nanti kapan-kapan beliin Kira buku gambar baru di Pustaka Senja itu ya, Ayah!' },
    ],
  },
];

/**
 * Obrolan spontan sesuai cuaca / waktu saat berjalan bersama.
 */
export const WEATHER_FAMILY_BANTERS: Partial<Record<TimeOfDay, FamilyBanterLine[][]>> = {
  morning: [
    [
      { speaker: 'nadia', text: 'Sinar matahari pagi ini hangat banget di pundak ya, Mas... senang bisa jalan pagi bertiga begini.' },
      { speaker: 'kira', text: 'Udara paginya wangi rumput sama roti hangat, Ayah!!' },
    ],
  ],
  sunset: [
    [
      { speaker: 'nadia', text: 'Langit jingga Kota Senja memang nggak pernah gagal bikin hati hangat kalau dilihat bareng kalian.' },
      { speaker: 'damar', text: 'Jam favoritku sekarang bukan lagi jam pulang kantor, Nad—tapi jam jalan sore sama kalian.' },
    ],
  ],
  rain_dusk: [
    [
      { speaker: 'kira', text: 'Asyik! Payung bening Kira bisa lihat titik-titik hujan jatuh dari atas!' },
      { speaker: 'nadia', text: 'Hati-hati ya Sayang, jangan injak genangan terlalu dalam nanti sepatumu basah.' },
    ],
    [
      { speaker: 'nadia', text: 'Aroma aspal basah sore-sore gini selalu mengingatkan aku waktu kita pertama pindah ke kota ini, Mas.' },
    ],
  ],
  night: [
    [
      { speaker: 'kira', text: 'Lampu-lampu jalannya hangat banget ya, Yah... Kira udah agak ngantuk tapi masih mau jalan sebentar lagi.' },
      { speaker: 'damar', text: 'Kalau capek bilang Ayah ya, Nak. Nanti Ayah gendong sampai rumah.' },
    ],
  ],
};

/**
 * Obrolan hangat acak saat pemain menekan tombol [T] Ajak Ngobrol Santai.
 */
export const CASUAL_FAMILY_BANTERS: FamilyBanterLine[][] = [
  [
    { speaker: 'kira', text: 'Ayah, besok hari Minggu kita belajar naik sepeda lagi di taman ya!' },
    { speaker: 'damar', text: 'Janji, Nak. Besok Ayah matikan notifikasi kerja seharian penuh buat Kira sama Bunda.' },
  ],
  [
    { speaker: 'nadia', text: 'Mas, pulang nanti mau dimasakin sop hangat atau kita jajan wedang jahe Pak Slamet aja?' },
    { speaker: 'kira', text: 'Dua-duanya boleh nggak, Bunda? Hehe!' },
  ],
  [
    { speaker: 'nadia', text: 'Kamu tahu nggak, Mas? Hari ini langkahmu kelihatan jauh lebih ringan daripada minggu lalu.' },
    { speaker: 'damar', text: 'Soalnya sekarang aku tahu arah pulangnya ke mana, Nad.' },
  ],
  [
    { speaker: 'kira', text: 'Ayah, coba lihat deh, kalau kita jalan pelan-pelan begini bayangan kita jadi panjang banget!' },
    { speaker: 'nadia', text: 'Biar nggak cepat hilang, foto bareng dulu yuk nanti pakai kamera Ayah!' },
  ],
  [
    { speaker: 'kira', text: 'Tadi di sekolah, teman-teman Kira bilang gambar keluarga Kira paling bagus karena semuanya senyum!' },
    { speaker: 'damar', text: 'Ayah bangga banget sama kamu, Sayang.' },
  ],
  [
    { speaker: 'nadia', text: 'Kalau lelah berhenti dulu di bangku taman nggak apa-apa ya, Mas. Nggak ada yang mengejar kita sore ini.' },
  ],
];

/**
 * Reaksi spontan Nadia & Kira untuk momen spesial & aktivitas bersama.
 */
export const EVENT_FAMILY_BANTERS: Record<string, FamilyBanterLine[]> = {
  walk_start_home: [
    { speaker: 'kira', text: 'YEAAAY!! Jalan-jalan bareng Ayah sama Bunda! Kira udah siap dari tadi!' },
    { speaker: 'nadia', text: 'Ayo Mas, kamu yang pimpin jalannya ya. Kami ikut di sampingmu.' },
  ],
  walk_start_away: [
    { speaker: 'nadia', text: 'Akhirnya ketemu juga! Tadi Kira semangat banget minta menyusul Ayah jalan sore.' },
    { speaker: 'kira', text: 'Ayo Ayah, tunjukin tempat paling seru di kota ini!' },
  ],
  walk_end: [
    { speaker: 'nadia', text: 'Terima kasih ya Mas buat waktu jalan barengnya... kami duluan istirahat di rumah ya.' },
    { speaker: 'kira', text: 'Dadah Ayah! Nanti cepat pulang ke rumah lagi ya!' },
  ],
  activity_cat: [
    { speaker: 'kira', text: 'Lucu bangettt! Kucing Sore langsung mendekat sambil bunyi purr-purr, Yah!' },
    { speaker: 'nadia', text: 'Sepertinya Sore sudah hafal banget sama keluarga kita ya.' },
  ],
  activity_boat: [
    { speaker: 'kira', text: 'Berlayar yang jauh ya, perahu kertas Ayah sama Kira!! Jangan tenggelam!' },
    { speaker: 'nadia', text: 'Lihat senyumnya, Mas... hal sesederhana ini sudah cukup bikin harinya sempurna.' },
  ],
  activity_guitar: [
    { speaker: 'kira', text: 'Prok prok prok!! Lagu Ayah bagus banget!! Main lagi dong nanti di rumah!' },
    { speaker: 'nadia', text: 'Suara gitar kamu tetap yang paling menenangkan, Mas.' },
  ],
  activity_coffee: [
    { speaker: 'nadia', text: 'Nikmati kopinya pelan-pelan ya, Mas. Aku dan Kira duduk santai menemani di sini.' },
  ],
  activity_bench: [
    { speaker: 'nadia', text: 'Anginnya sejuk banget ya duduk bertiga begini... rasanya waktu boleh berhenti sebentar.' },
  ],
  activity_photo: [
    { speaker: 'kira', text: 'Ciisss!! Lihat deh Yah, foto keluarga kita pasti bagus banget di galeri HP!' },
  ],
  interior_music_cassette: [
    { speaker: 'kira', text: 'Wah, suara kasetnya bunyi "klik" kayak di film lama, Yah! Lagunya enak banget!' },
    { speaker: 'nadia', text: 'Dulu kamu sampai rela nabung uang makan demi beli kaset-kaset di rak ini kan, Mas?' },
  ],
  interior_kios_fridge: [
    { speaker: 'kira', text: 'Dingin banget udaranya!! Kira mau susu stroberi yang botol merah muda ya, Ayah!' },
    { speaker: 'nadia', text: 'Satu saja ya Sayang, biar nanti malam nggak batuk.' },
  ],
  interior_kira_desk: [
    { speaker: 'kira', text: 'Ayah lihat boneka beruang Kira! Tadi pagi Kira juga gambar Ayah sama Bunda di buku baru!' },
    { speaker: 'nadia', text: 'Tiap malam sebelum tidur dia selalu merapikan krayonnya sendiri lho, Mas.' },
  ],
  activity_swing: [
    { speaker: 'kira', text: 'WIIIHH!! Dorong lebih tinggi lagi, Ayaaah!! Seru bangeeet!!' },
    { speaker: 'nadia', text: 'Pegangan rantai yang erat ya Sayang! Haha, lihat mukanya senang banget, Mas!' },
  ],
  activity_koi: [
    { speaker: 'kira', text: 'Waaah!! Ikan koi warna oranye sama kuningnya langsung datang rebutan makan, Yah!!' },
    { speaker: 'nadia', text: 'Air danaunya jernih banget hari ini, ikannya kelihatan jelas semua ya.' },
  ],
  activity_kite: [
    { speaker: 'kira', text: 'TINGGI BANGET, AYAH!! Layangannya hampir menyentuh awan senja!! Tarik lagi benangnya!' },
    { speaker: 'nadia', text: 'Keren banget, Mas! Dulu kamu jago main layangan waktu kecil ya?' },
  ],
  activity_bus_stop: [
    { speaker: 'nadia', text: 'Duduk berteduh di halte sambil lihat lampu mobil lewat itu ada tenangnya sendiri ya, Mas.' },
    { speaker: 'kira', text: 'Kira hitung ada berapa mobil warna merah yang lewat depan halte kita!' },
  ],
  activity_pigeons: [
    { speaker: 'kira', text: 'WAAAH!! Burung merpatinya datang semua makan remah roti dari Ayah!! Gemes bangettt!' },
    { speaker: 'nadia', text: 'Pelan-pelan geraknya ya Sayang, biar burungnya nggak kaget terbang lagi.' },
  ],
  after_rain_rainbow: [
    { speaker: 'kira', text: 'AYAAAH!! BUNDAAA!! Lihat ke langit barat di atas danau ada PELANGI!!' },
    { speaker: 'nadia', text: 'Cantik banget ya, Mas... sehabis hujan reda, langit kota ini selalu terasa baru lagi.' },
  ],
  activity_picnic: [
    { speaker: 'kira', text: 'YEAAAY piknik di rumput taman!! Kira mau semangka dingin sama teh hangatnya Bunda!' },
    { speaker: 'nadia', text: 'Nyaman banget ya duduk di tikar begini, Mas... rasanya nggak pengin cepat-cepat pulang.' },
  ],
  activity_fountain: [
    { speaker: 'kira', text: 'Kira udah lempar koin harapan ke air mancur! Kira doain Ayah sehat terus sama sering jalan bareng Kira!' },
    { speaker: 'nadia', text: 'Aamiin, Sayang... dengar suara percikan air mancur di sore hari bikin adem banget.' },
  ],
  activity_busker: [
    { speaker: 'kira', text: 'Waaah petikan gitar Om Seno di tepi sungai enak banget, Yah! Mirip lagu yang Ayah mainin di rumah!' },
    { speaker: 'nadia', text: 'Sore di tepi sungai sambil dengar gitar akustik begini bikin langkah terasa ringan banget ya, Mas.' },
  ],
  activity_office_lounge: [
    { speaker: 'kira', text: 'Dari kursi jendela kantor Ayah kelihatan semua angkot sama halte bus di seberang jalan!' },
    { speaker: 'nadia', text: 'Istirahat sebentar di sini enak ya, Mas... menarik napas dulu sebelum melangkah lagi.' },
  ],
  activity_water_garden: [
    { speaker: 'nadia', text: 'Wah, terima kasih banyak ya Mas sudah bantu menyiram pot melati sama mawar di teras! Langsung kelihatan segar banget daunnya.' },
    { speaker: 'kira', text: 'Bunga matahari kecil punya Kira juga ikut mekar tuh, Ayah!! Wangi tanah basahnya enak banget!' },
  ],
  activity_home_mailbox: [
    { speaker: 'nadia', text: 'Ada kartu pos dari Ibu di Bandung ya, Mas? Nanti malam kita telepon Ibu bareng Kira yuk.' },
    { speaker: 'kira', text: 'Horeee!! Nenek kirim jaket kuning buat Kira!!' },
  ],
  activity_bridge_locks: [
    { speaker: 'nadia', text: 'Gembok-gembok kecil di pagar jembatan ini makin banyak ya, Mas... tapi gembok tembaga kita dari 2019 tetap paling manis.' },
    { speaker: 'kira', text: 'Waaah lampu-lampu kecil di pagar jembatannya kayak kunang-kunang baris rapi di atas sungai, Yah!' },
  ],
  activity_river_angler: [
    { speaker: 'kira', text: 'Sssst!! Pelan-pelan jalannya, Bunda, nanti ikan yang mau dipancing Pak Karno kabur!' },
    { speaker: 'nadia', text: 'Tenang banget ya lihat warga duduk santai memancing di pinggir sungai begini.' },
  ],
  activity_vinyl_turntable: [
    { speaker: 'kira', text: 'Waaah piringan hitamnya muter-muter terus jarumnya gerak sendiri, Ayah!! Keren bangeeet!' },
    { speaker: 'nadia', text: 'Suara piringan hitam di Toko Nada Lama memang beda ya, Mas... hangat dan bikin betah lama-lama.' },
  ],
  activity_kios_vending: [
    { speaker: 'kira', text: 'KLUNG!! Minuman dinginnya jatuh dari mesin bercahaya! Kira suka banget lampu biru Kios Harmoni malam-malam!' },
    { speaker: 'nadia', text: 'Segar ya, Mas, mampir sebentar beli minuman dingin di pinggir jalan sambil lihat bus kota lewat.' },
  ],
  activity_cafe_cat: [
    { speaker: 'kira', text: 'Sssst... lucu bangettt kucing "Moka" bobo melingkar di kursi Om Bima! Bulunya lembut banget, Yah!' },
    { speaker: 'nadia', text: 'Nyenyak banget tidurnya, kayaknya Moka ikut menikmati wangi kopi sama musik pelan di kedai ini.' },
  ],
  activity_corner_warung: [
    { speaker: 'nadia', text: 'Warung Bu Rina ini penolong banget lho Mas kalau mendadak kehabisan gula atau kecap malam-malam.' },
    { speaker: 'kira', text: 'Lihat Yah, kerupuk putih di toples besarnya kelihatan renyah banget!' },
  ],
  activity_badminton: [
    { speaker: 'kira', text: 'PLOK! PLOK!! Keren banget koknya terbang tinggi banget lewat net, Ayah!! Besok ajarin Kira main ya!' },
    { speaker: 'nadia', text: 'Wah, seru banget! Lama nggak lihat kamu main bulu tangkis di lapangan gang kayak dulu, Mas!' },
  ],
  activity_park_stretch: [
    { speaker: 'nadia', text: 'Tarik napas pelan-pelan, Mas... enak banget peregangan bareng warga di rumput taman begini.' },
    { speaker: 'kira', text: 'Kira bisa angkat tangan paling tinggi nih, lihat deh Ayah!!' },
  ],
  activity_toy_train: [
    { speaker: 'kira', text: 'TUT-TUUUT!! Kereta kayu Kira jalan lagi!! Ayah lihat, keretanya lewat jembatan kecil tuh!!' },
    { speaker: 'nadia', text: 'Dari minggu lalu dia terus cerita pengin main kereta kayu itu bareng Ayah di karpet.' },
  ],
  activity_close_laptop: [
    { speaker: 'nadia', text: 'Akhirnya laptop kantornya ditutup juga ya, Mas... sekarang waktunya benar-benar istirahat di rumah.' },
    { speaker: 'kira', text: 'Horeee!! Ayah nggak kerja lagi malam ini! Ayo main sama Kira!' },
  ],
  activity_kentongan: [
    { speaker: 'kira', text: 'TOK-TOK-TOK!! Suara kentongan bambunya nyaring banget, Ayah!! Kayak di cerita ronda malam!' },
    { speaker: 'nadia', text: 'Haha, pelan-pelan ya Mas, nanti bapak-bapak RT 04 mengira sudah waktunya ronda malam nih.' },
  ],
  activity_pos_kamling: [
    { speaker: 'nadia', text: 'Adem ya duduk sebentar di Pos Kamling sambil lihat papan catur sama termos kopi begini.' },
    { speaker: 'kira', text: 'Ayah, nanti ajarin Kira main catur pakai kuda-kudaan kecil itu ya!' },
  ],
  activity_kota_senja_monument: [
    { speaker: 'nadia', text: '"Kota Senja — Ruang untuk Pulang"... bagus banget ya kalimat di tugu taman bundar ini, Mas.' },
    { speaker: 'kira', text: 'Bunga-bunga di sekeliling tugunya warna-warni banget! Nanti kita foto di sini ya, Yah!' },
  ],
  activity_rooftop_telescope: [
    { speaker: 'kira', text: 'AYAAAH!! Gantian dong Kira mau intip lewat teropongnya!! Kelihatan rumah kita nggak di bawah?!' },
    { speaker: 'nadia', text: 'Lucu ya Mas, dari atas sini rumah kita kelihatan kecil banget, tapi tetap paling terang di hati.' },
  ],
  activity_rt_board: [
    { speaker: 'nadia', text: 'Eh, lihat tuh Mas di papan pengumuman RT, nama kamu masuk jadwal ronda malam Sabtu lho!' },
    { speaker: 'kira', text: 'Hihi, ada tulisan tentang kucing oranye "Sore" juga di papan pengumuman, Bunda!' },
  ],
  activity_melati_projector: [
    { speaker: 'kira', text: 'WAAAH!! Layar tancap di kompleks kita nyala, Ayah!! Kayak bioskop di bawah bintang!' },
    { speaker: 'nadia', text: 'Lucu ya Mas, duduk di tikar bareng tetangga sambil nonton proyektor begini rasanya hangat banget.' },
  ],
  activity_cafe_bikes: [
    { speaker: 'nadia', text: 'Keren ya sekarang Kedai Bima makin ramai sampai ada rak sepeda khusus sama motor antar kopi segala.' },
    { speaker: 'kira', text: 'Kring-kring!! Nanti kalau Kira udah gede, Kira mau gowes sepeda sendiri ke kedai Om Bima ah!' },
  ],
  activity_wind_chime: [
    { speaker: 'nadia', text: 'Suara lonceng bambu di teras itu selalu jadi tanda favoritku kalau angin sore mulai bertiup, Mas.' },
    { speaker: 'kira', text: 'Klotak-klotak merdu banget, Yah!! Kayak musik kayu waktu liburan di desa nenek!' },
  ],
  activity_river_artist: [
    { speaker: 'kira', text: 'WAAAH!! Lukisan Jembatan Lampion punya Om Dimas mirip banget sama aslinya, Ayah!! Kira mau belajar melukis juga!' },
    { speaker: 'nadia', text: 'Indah banget ya warna langit senjanya di kanvas... bikin kita ingat betapa cantiknya kota ini kalau mau berhenti sebentar.' },
  ],
  activity_station_gate: [
    { speaker: 'kira', text: 'BIP-BIP!! Pintunya langsung kebuka sendiri warna hijau, Ayah!! Keren bangettt!' },
    { speaker: 'nadia', text: 'Ingat nggak Mas, dulu tiap sore kamu pasti lewat gerbang tap stasiun ini sambil buru-buru mengejar kereta?' },
  ],
  activity_pak_ujang: [
    { speaker: 'nadia', text: 'Pak Ujang telaten banget ya Mas menjahit sepatu dengan tangan... awet banget hasil jahitannya.' },
    { speaker: 'kira', text: 'Sepatu kerja Ayah jadi kinclong lagi kayak baru!! Makasih, Kakek Ujang!' },
  ],
  activity_pingpong: [
    { speaker: 'kira', text: 'TIK-TOK! TIK-TOK!! Bolanya cepet banget memantul di meja biru, Ayah!! Kira mau pegang bet merahnya!' },
    { speaker: 'nadia', text: 'Wah, seru banget! Meja ping-pong RT 04 ini bikin sore di kompleks kita makin ramai ya, Mas.' },
  ],
  activity_atm_booth: [
    { speaker: 'nadia', text: 'Ambil uang tunai secukupnya aja ya Mas buat jajan kaki lima nanti malam.' },
    { speaker: 'kira', text: 'Bip-bip... bunyi mesin uangnya lucu banget, Yah! Nanti beli es krim juga ya!' },
  ],
  activity_station_opang: [
    { speaker: 'nadia', text: 'Abang-abang ojek di depan stasiun ini ramah banget ya, Mas... dari dulu selalu hafal alamat Jl. Melati.' },
    { speaker: 'kira', text: 'Halo Om Hendra!! Motornya helmnya ada dua biar penumpang nggak kehujanan ya!' },
  ],
  activity_park_balloon: [
    { speaker: 'kira', text: 'WAAAH!! BALONNYA TERBANG NGIKUTIN KIRA, AYAH!! Makasih banyak, Kira pegang talinya erat-erat!' },
    { speaker: 'nadia', text: 'Lucu banget lihatnya, Mas... senyum Kira langsung selebar langit sore!' },
  ],
  activity_retro_payphone: [
    { speaker: 'nadia', text: 'Ya ampun, boks telepon umum sama bis surat oranye ini masih awet ya, Mas! Ingat dulu kamu nelepon aku pakai koin gopean?' },
    { speaker: 'kira', text: 'Teleponnya ada kabel keritingnya, Bunda!! Terus suratnya dimasukin ke kotak oranye besar itu?' },
  ],
  activity_garden_swing: [
    { speaker: 'nadia', text: 'Adem banget ya Mas berayun pelan di kursi kayu ini sambil memandang Danau Senja...' },
    { speaker: 'kira', text: 'Ayun pelan-pelan ya Ayah! Enak banget anginnya, kayak lagi liburan!' },
  ],
  activity_melati_chess: [
    { speaker: 'kira', text: 'Waaah!! Kuda putihnya Ayah melompat "tok!" di papan kotak-kotak!! Pak Yanto sampai ketawa!' },
    { speaker: 'nadia', text: 'Akrab banget ya Mas tetangga RT 04 kita, sore-sore santai main catur sambil ngopi di dekat Pos Ronda.' },
  ],
  activity_krl_led_board: [
    { speaker: 'kira', text: 'Lihat deh Bunda, papan lampunya bisa ngasih tahu berapa meter lagi keretanya datang!! Keren banget!' },
    { speaker: 'nadia', text: 'Sekarang Stasiun Senja makin rapi dan informatif ya, Mas... nggak perlu bingung lagi menunggu kereta.' },
  ],
  activity_lotus_pond: [
    { speaker: 'kira', text: 'WAAAH!! Bunga teratai warna pink-nya mekar besar banget di atas air, Bunda!! Tadi ada kodok kecil loncat!' },
    { speaker: 'nadia', text: 'Cantik banget sudut danau yang ini ya, Mas... daun teratainya mengapung tenang bikin hati ikut adem.' },
  ],
  activity_plaza_weather_totem: [
    { speaker: 'kira', text: 'Kincir angin kecil di atas papan kantor Ayah muter-muter terus!! Suhu kotanya kelihatan besar banget!' },
    { speaker: 'nadia', text: 'Kualitas udaranya masih baik dan segar ya hari ini, Mas. Pas banget buat jalan sore tanpa buru-buru.' },
  ],
  activity_melati_birdcage: [
    { speaker: 'kira', text: 'Cuit-cuit!! Burung kuning kecilnya nyanyi merdu banget di sangkar bambu, Ayah!! Dia loncat-loncat!' },
    { speaker: 'nadia', text: 'Suara burung kicau dari teras tetangga itu bikin pagi di Jl. Melati terasa damai sekali ya, Mas.' },
  ],
  activity_nada_poster_bench: [
    { speaker: 'nadia', text: 'Lihat deh Mas, poster konser akustik tahun sembilan puluhan itu masih tertempel rapi di samping Toko Musik Nada Lama!' },
    { speaker: 'kira', text: 'Wah, bangkunya adem banget di bawah pohon! Nanti kalau Ayah manggung lagi, poster Ayah ditempel di sini ya!' },
  ],
  activity_drinking_fountain: [
    { speaker: 'kira', text: 'Waaah airnya melengkung jernih kayak air mancur mini, Ayah!! Segar banget habis jalan kaki di taman!' },
    { speaker: 'nadia', text: 'Enak banget ya Mas taman kota sekarang punya keran air siap minum yang bersih dan terawat begini.' },
  ],
  activity_river_stone_bench: [
    { speaker: 'nadia', text: 'Duduk di bangku batu tepi sungai ini adem banget ya, Mas... suara airnya bikin pikiran langsung tenang.' },
    { speaker: 'kira', text: 'Ayah, lihat pantulan Menara Nusantara sama lampion di sungai dari sini!! Keren bangeeet!' },
  ],
  activity_park_wayfinder: [
    { speaker: 'kira', text: 'Ayah! Panah kayunya nunjuk ke Danau Senja, Toko Musik, sama Gerobak Jasuke!! Kira bisa jadi pemandu jalan!' },
    { speaker: 'nadia', text: 'Rapi banget ya penunjuk arah sama lampu-lampu tamannya, Mas... sore di jalur pejalan kaki ini terasa makin hangat.' },
  ],
  activity_mbak_sari_fruit: [
    { speaker: 'nadia', text: 'Mangga harum manis sama jeruknya Mbak Sari segar banget ya, Mas! Pas banget buat pencuci mulut malam nanti di rumah.' },
    { speaker: 'kira', text: 'Waaah semangkanya merah banget, Bunda!! Timbangan gantungnya goyang-goyang pas buahnya ditimbang!' },
  ],
  activity_melati_portal: [
    { speaker: 'kira', text: 'Lihat deh Ayah, muka Kira kelihatan bulat lucu di kaca cermin cembung dekat portal!! Hihihi!' },
    { speaker: 'nadia', text: 'Setiap kali lewat portal merah-putih Jl. Melati ini, rasanya langsung lega karena sudah sampai rumah ya, Mas.' },
  ],
  activity_barber_rapi_jaya: [
    { speaker: 'nadia', text: 'Wah, rambutmu langsung kelihatan rapi dan segar banget, Mas! Bang Darto memang paling telaten.' },
    { speaker: 'kira', text: 'Lampu tabung merah-putih-birunya muter terus kayak permen raksasa, Ayah!! Ayah jadi makin ganteng!' },
  ],
  activity_bu_ningsih_plants: [
    { speaker: 'nadia', text: 'Ih, pot terakota sama monstera Bu Ningsih cantik-cantik banget, Mas! Cocok banget ditaruh di teras Jl. Melati!' },
    { speaker: 'kira', text: 'Kira mau pilih kaktus mungil buat di dekat jendela kamar ya, Bunda! Nanti Kira siram tiap pagi!' },
  ],
  activity_pak_ahmad_gallon: [
    { speaker: 'nadia', text: 'Kebetulan banget, galon di dapur tinggal sedikit, Mas! Untung Pak Ahmad siap antar langsung pakai sepedanya.' },
    { speaker: 'kira', text: 'Waaah galon birunya bisa diangkut di belakang sepeda Pak Ahmad!! Kuat banget ya, Ayah!' },
  ],
  activity_danau_ducks: [
    { speaker: 'kira', text: 'KWEK-KWEK!! Bebek-bebeknya berenang ngebut nyamperin remah roti Kira, Bunda!! Lucu bangeeet!' },
    { speaker: 'nadia', text: 'Pagi di Danau Senja jadi terasa jauh lebih hidup ya, Mas... senang banget lihat Kira ketawa lepas begini.' },
  ],
  activity_ibu_lela_flowers: [
    { speaker: 'nadia', text: 'Wangi bunga melati sama mawar merah muda Ibu Lela harum banget, Mas... makasih ya sudah dibeliin buket!' },
    { speaker: 'kira', text: 'Kira mau pilih bunga krisan kuning buat ditaruh di vas meja makan rumah kita, Ayah!' },
  ],
  activity_mushola_al_ikhlas: [
    { speaker: 'nadia', text: 'Adem banget ya Mas serambi Mushola Al-Ikhlas ini... tiap sore lampu terasnya selalu bikin hati tenang.' },
    { speaker: 'kira', text: 'Ayah! Itu bedug kayunya gede banget!! Suaranya lembut dan hangat ya pas sore hari!' },
  ],
  activity_angkot_route_board: [
    { speaker: 'nadia', text: 'Lengkap banget sekarang papan trayek angkot di Jl. Kenangan, Mas—rute ke Stasiun sampai Taman tertulis jelas.' },
    { speaker: 'kira', text: 'Ayah! Itu angkot biru-kuning yang suka lewat depan halte ya! Bangku tunggunya juga teduh!' },
  ],
  activity_bengkel_mas_budi: [
    { speaker: 'nadia', text: 'Untung bengkel Mas Budi selalu siap isi angin di pinggir Jl. Kenangan ya, Mas—aman buat motor sama sepeda kita.' },
    { speaker: 'kira', text: 'Pssshh!! Suara angin dari tabung kuningnya keren banget, Ayah!! Bannya jadi kencang lagi!' },
  ],
  activity_laundry_harum_melati: [
    { speaker: 'nadia', text: 'Mmm!! Dari depan pintu aja wangi lavender Laundry Harum Melati sudah semerbak banget ya, Mas!' },
    { speaker: 'kira', text: 'Lihat deh Bunda, baju-bajunya muter-muter di dalam kaca mesin cuci kayak komidi putar!!' },
  ],
  activity_city_bike_share: [
    { speaker: 'kira', text: 'KRING-KRING!! Waaah sepeda sewa depan kantor Ayah warna kuning sama biru toskanya keren banget!!' },
    { speaker: 'nadia', text: 'Praktis banget ya Mas sekarang di depan Menara Nusantara ada stasiun sepeda sewa kota—sehat dan ramah lingkungan!' },
  ],
  activity_pak_karto_watch: [
    { speaker: 'nadia', text: 'Pak Karto telaten banget ya Mas benerin jam tangan di pinggir stasiun—bahkan jam lama pun bisa hidup lagi di tangannya.' },
    { speaker: 'kira', text: 'Tik-tok-tik-tok!! Lihat deh Yah, jarum jam di dinding lapaknya muter barengan semuanya!!' },
  ],
  activity_pedal_duck_boats: [
    { speaker: 'kira', text: 'WAAAH!! Ada perahu bebek kuning sama angsa putih di tepi Danau Senja!! Kapan-kapan kita kayuh bertiga ya, Ayah!' },
    { speaker: 'nadia', text: 'Lucu banget lihat perahu bebeknya bergoyang pelan di air danau—bikin suasana Taman Senja makin terasa kayak liburan!' },
  ],
  activity_park_hanging_lights: [
    { speaker: 'nadia', text: 'Cantik banget ya Mas deretan lampu gantung hangat di atas alun-alun taman ini... rasanya syahdu sekali.' },
    { speaker: 'kira', text: 'Bintang-bintang kecilnya nyala di atas kepala Kira, Ayah!! Kayak langit senja turun ke taman!' },
  ],
  activity_ibu_tati_veggie: [
    { speaker: 'nadia', text: 'Wah, bayam sama tempe Ibu Tati masih segar banget, Mas! Malam ini aku bikin sayur bening sama tempe goreng hangat ya!' },
    { speaker: 'kira', text: 'Wortelnya warna oranye terang banget, Bunda!! Kira mau ikut bantuin cuci sayur di dapur nanti!' },
  ],
  activity_sari_tailor: [
    { speaker: 'nadia', text: 'Jahitan Bu Sari tuh rapi banget lho Mas—seragam Kira sama kemeja kerjamu selalu awet kalau dipermak di sini.' },
    { speaker: 'kira', text: 'Trrrrr!! Mesin jahit hitam Bu Sari bunyinya lucu banget, Yah!! Benangnya warna-warni kayak pelangi!' },
  ],
  activity_rail_crossing_post: [
    { speaker: 'kira', text: 'TENG-TENG-TENG!! Lampu merah silangnya kedip-kedip terus palangnya gerak, Ayah!! Kereta KRL-nya mau lewat!' },
    { speaker: 'nadia', text: 'Terima kasih ya Pak Maman selalu sigap menjaga pintu pelintasan Stasiun Senja pagi sampai malam.' },
  ],
  activity_apotek_sehat_melati: [
    { speaker: 'nadia', text: 'Tenang banget ya Mas punya Apotek Sehat Melati yang buka 24 jam dekat rumah—apa pun kebutuhannya tinggal jalan sebentar.' },
    { speaker: 'kira', text: 'Lampu tanda tambah hijaunya terang banget malam-malam, Yah!! Mbak Nita kasih stiker plester lucu buat Kira!' },
  ],
  activity_toy_donation_box: [
    { speaker: 'kira', text: 'Ayah! Kira mau titip buku cerita kelinci yang sudah selesai Kira baca biar teman-teman di taman bisa ikut baca juga!' },
    { speaker: 'nadia', text: 'Pintar banget anak Bunda... berbagi mainan dan buku di kotak kecil taman ini pasti bikin banyak anak ikut tersenyum.' },
  ],
  activity_konter_berkah: [
    { speaker: 'nadia', text: 'Syukurlah token listrik rumah sudah diisi sekalian ya, Mas—nggak bunyi "tit-tit" lagi deh malam ini, hehe.' },
    { speaker: 'kira', text: 'Kios lampunya warna biru-kuning terang banget, Ayah!! Mas Fajar cepat banget pencet komputernya!' },
  ],
  activity_lake_bird_scope: [
    { speaker: 'kira', text: 'WAAAH!! Dari teropong kuning ini kelihatan burung putih panjang berdiri dekat bunga teratai, Ayah!!' },
    { speaker: 'nadia', text: 'Bagus banget ya Mas ada papan edukasi flora fauna Danau Senja begini—Kira jadi makin kenal alam sekitar kota kita.' },
  ],
  activity_dapur_manis_bakery: [
    { speaker: 'nadia', text: 'Wangi bolu kukus pandan sama kue lapis dari Dapur Manis tercium sampai depan pintu ya, Mas! Pas buat teman teh sore.' },
    { speaker: 'kira', text: 'Kue tart cokelatnya muter pelan di dalam kaca etalase, Bunda!! Kira mau bolu kukus mekar warna pink!' },
  ],
  activity_river_gauge_post: [
    { speaker: 'kira', text: 'Ayah! Penggaris besar biru-kuning-merah di dinding sungai itu buat ukur dalamnya air ya?! Kincir anginnya muter terus!' },
    { speaker: 'nadia', text: 'Bagus banget ya Mas tepi jembatan sekarang punya pos pantau tinggi air dan cuaca—warga jadi lebih tenang saat musim hujan.' },
  ],
  activity_kota_tempo_dulu: [
    { speaker: 'nadia', text: 'Ya ampun Mas, lihat foto tahun 1996 itu... kamu kecil lucu banget digandeng almarhum Bapak di tepi jembatan kayu!' },
    { speaker: 'kira', text: 'Ayah kecil sepatunya kebesaran!! Hihihi... Kakek kelihatan sayang banget sama Ayah ya!' },
  ],
  activity_butterfly_garden: [
    { speaker: 'kira', text: 'Bunda!! Kupu-kupu kuningnya terbang melingkar di atas bunga bugenvil!! Kira diem biar dia hinggap ya!' },
    { speaker: 'nadia', text: 'Ingat kan Mas yang pernah kubilang? Hal terindah itu datang sendiri waktu kita mau berhenti sebentar dan menikmati hari.' },
  ],
  activity_paddy_saung: [
    { speaker: 'nadia', text: 'Ya ampun Mas, duduk di saung bambu tepi sawah ini rasanya langsung kayak pulang ke kampung Ibu... anginnya wangi padi.' },
    { speaker: 'kira', text: 'Ayah! Lihat burung putih panjangnya jalan pelan-pelan di antara padi!! Terus bunyi angklungnya merdu banget!' },
  ],
  activity_bamboo_waterwheel: [
    { speaker: 'kira', text: 'KLUK-KLUK-BYUR!! Kincir bambunya muter makin kencang kena air pancuran, Ayah!! Segar bangeeet!' },
    { speaker: 'nadia', text: 'Suara air jatuh dari pancuran bambu begini selalu sukses bikin kepala langsung adem ya, Mas.' },
  ],
  activity_paddy_scarecrow: [
    { speaker: 'kira', text: 'Hihihi!! Orang-orangan sawahnya pakai topi caping kayak petani beneran, Bunda!! Tangannya goyang-goyang!' },
    { speaker: 'nadia', text: 'Lucu ya Mas, jalan bertiga menyusuri pematang sawah sore-sore begini rasanya damai luar biasa.' },
  ],
  activity_rooftop_pergola: [
    { speaker: 'nadia', text: 'Hangat banget duduk di sofa Sky Garden depan api hias ini, Mas... lampu seluruh Kota Senja berkilau dari atas sini.' },
    { speaker: 'kira', text: 'WAAAH!! Dari sofa atas gedung ini kelihatan helipad sama bintang-bintang dekat banget, Ayah!!' },
  ],
  activity_rooftop_vending: [
    { speaker: 'kira', text: 'Klung!! Cokelat hangat dari mesin di atas atap gedung rasanya makin enak kena angin malam, Bunda!!' },
    { speaker: 'nadia', text: 'Pas banget Mas, angin puncak gedung agak dingin—pegang cangkir hangat sambil lihat cakrawala yuk.' },
  ],
  activity_station_bench: [
    { speaker: 'kira', text: 'Ayah!! Kita duduk di bangku peron sambil nunggu kereta KRL-nya bunyi TING-TING-TING lewat depan kita ya!!' },
    { speaker: 'nadia', text: 'Jam besar kolonial Stasiun Senja di belakang kita klasik banget ya, Mas... serasa di film-film lama.' },
  ],
  activity_water_lantern: [
    { speaker: 'kira', text: 'WAAAH!! Bunga teratai lampunya nyala mengapung di atas air, Bunda!! Semoga doa kita bertiga sampai jauh ya!' },
    { speaker: 'nadia', text: 'Cantik sekali pantulan lilin kecilnya di air, Mas... terima kasih sudah meluangkan malam setenang ini untuk kita.' },
  ],
  activity_tabebuya_bench: [
    { speaker: 'kira', text: 'AYAAAH!! Bunga warna pink sama kuningnya turun kayak salju sore di pinggir jalan stasiun!! Kira tangkap satu ya!' },
    { speaker: 'nadia', text: 'Cantik banget ya Mas koridor pohon Tabebuya di Jl. Stasiun Timur ini... rasanya teduh sekali duduk melihat kereta lewat.' },
  ],
  activity_bamboo_pavilion: [
    { speaker: 'nadia', text: 'Ya ampun Mas, duduk lesehan di paviliun bambu utara sambil minum teh melati hangat menghadap Danau Senja ini damai sekali...' },
    { speaker: 'kira', text: 'Suara batang bambunya bergesekan tertiup angin kayak bisik-bisik lembut ya, Bunda! Tehnya wangi bunga melati!' },
  ],
  activity_home_shoes: [
    { speaker: 'kira', text: 'Hihihi!! Sepatu kuning kecil Kira berbaris rapi sebelahan sama sepatu kerja Ayah dan sepatu Bunda!' },
    { speaker: 'nadia', text: 'Lihat tiga pasang sepatu kita sejajar di dekat pintu begini saja selalu bikin hati hangat ya, Mas.' },
  ],
  activity_bima_roaster: [
    { speaker: 'nadia', text: 'Mmm!! Wangi biji kopi Gayo yang baru disangrai di mesin tembaga Bima harum banget sampai ke seluruh ruangan!' },
    { speaker: 'kira', text: 'Ayah! Lihat baling-baling di piringan kopi Om Bima muter-muter mengaduk biji cokelatnya!!' },
  ],
  activity_listening_booth: [
    { speaker: 'kira', text: 'WAAAH!! Jarum lampu kuningnya goyang-goyang mengikuti musik kasetnya, Ayah!! Kira mau coba pakai headphone besarnya!' },
    { speaker: 'nadia', text: 'Bilik dengar kaset analog di Nada Lama ini bikin kangen zaman kita berburu kaset indie dulu ya, Mas.' },
  ],
  activity_kios_steamer: [
    { speaker: 'kira', text: 'YEEEY!! Bakpao hangat rasa cokelat lumer dari lemari kaca Kios Harmoni lembut banget, Bunda!!' },
    { speaker: 'nadia', text: 'Pas banget buat ganjal perut waktu jalan sore atau malam ya, Mas—masih mengepul hangat!' },
  ],
  activity_lobby_model: [
    { speaker: 'kira', text: 'AYAAAH!! Lihat di dalam kotak kaca ini ada Kota Senja versi mainan kecil!! Itu jembatan sama rumah kita kelihatan!!' },
    { speaker: 'nadia', text: 'Detail banget ya maket tata kotanya, Mas... dari sini kelihatan betapa dekatnya kantor dan rumah kita sebenarnya.' },
  ],
  activity_nada_mural: [
    { speaker: 'nadia', text: '"Setiap lagu yang jujur selalu tahu jalan pulangnya"... indah banget ya mural di dinding belakang Nada Lama ini, Mas.' },
    { speaker: 'kira', text: 'WAAAH!! Gambar gitarnya gede banget di tembok bata, Ayah!! Ada burung putih terbang di atas sungainya juga!' },
  ],
  activity_garden_saron: [
    { speaker: 'kira', text: 'TING-TONG-TING!! Suara perunggu emasnya nyaring dan adem banget kayak gamelan, Ayah!! Kira mau ketuk sekali lagi!' },
    { speaker: 'nadia', text: 'Senang banget ya Mas sekarang taman saku tepi sungai utara punya alat musik publik—anak-anak bisa kenal nada Nusantara.' },
  ],
  activity_backyard_swing: [
    { speaker: 'kira', text: 'YEEEY!! Ayunan ban di pohon belakang rumah kita goyang-goyang adem banget, Ayah!! Dorong pelan-pelan ya!' },
    { speaker: 'nadia', text: 'Halaman belakang rumah kita rasanya jadi tempat paling tenang buat ngadem sore-sore ya, Mas.' },
  ],
  activity_nadia_herbs: [
    { speaker: 'nadia', text: 'Lihat deh Mas, daun pandan sama cabai rawit di bedeng belakang dapur sudah rimbun banget—nanti malam tinggal petik segar!' },
    { speaker: 'kira', text: 'Bunda!! Daun kemanginya wangi banget pas kesentuh tangan Kira!!' },
  ],
  activity_heritage_bell: [
    { speaker: 'kira', text: 'TANG-TANG!! Lonceng kereta tahun 1928-nya nyaring banget, Ayah!! Burung merpatinya langsung terbang kaget hihihi!' },
    { speaker: 'nadia', text: 'Keren banget ya Mas monumen roda lokomotif uap di selatan stasiun ini—terasa sekali sejarah panjang Kota Senja.' },
  ],
  activity_batik_gallery: [
    { speaker: 'nadia', text: 'Motif Batik Mega Mendung sama Parang di etalase Galeri Senja ini halus banget tulisannya ya, Mas.' },
    { speaker: 'kira', text: 'Bunda!! Kain warna birunya ada gambar awan-awan lucu kayak di buku gambar Kira!!' },
  ],
  activity_south_post: [
    { speaker: 'kira', text: 'Ayah!! Tabung oranye depan Kantor Pos ini tempat masukin surat buat dikirim jauh ya?!' },
    { speaker: 'nadia', text: 'Klasik banget ya bis surat oranye sama etalase prangko filateli di Kantor Pos Selatan ini, Mas.' },
  ],
  activity_west_hammock: [
    { speaker: 'kira', text: 'WAAAH!! Ayunan kain gantung di tepi barat danau ini empuk banget goyang-goyang lihat air senja, Ayah!!' },
    { speaker: 'nadia', text: 'Sudut barat Danau Senja ini tenang luar biasa ya, Mas... anginnya sejuk tanpa suara kendaraan sama sekali.' },
  ],
  activity_north_clock: [
    { speaker: 'nadia', text: 'Bundaran Tugu Jam Utara sama etalase buku Pustaka Senja di seberang ini rapi banget suasananya ya, Mas.' },
    { speaker: 'kira', text: 'Ayah! Di bawah jam tingginya ada kolam air biru kecilnya!!' },
  ],
};
