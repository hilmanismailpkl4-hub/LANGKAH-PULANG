import { DialogueScript } from '../types/game';

/**
 * Cerita Mendalam Pak Darman (Penjaga Lapak Buku Bekas Peron Stasiun Kereta Tua Senja):
 * "Jadwal Kereta Jumat Pukul 17.40 & Jam Saku Kuningan Bu Ratna (1998)"
 */
export const PAK_DARMAN_DEEP_DIALOGUES: Record<string, DialogueScript> = {
  story_pak_darman_kereta_1740: {
    id: 'story_pak_darman_kereta_1740',
    startNodeId: 'spd_1',
    nodes: {
      spd_1: {
        id: 'spd_1',
        speaker: 'narator',
        emotion: 'tenang',
        text: 'Di atas peti kayu kecil di samping kursi lipat Pak Darman, tergeletak sebuah buku jadwal perjalanan kereta tahun 1998 bersampul karton marun yang sudah pudar, ditindih jam saku kuningan tua yang jarumnya berhenti tepat di pukul 17.40.',
        onEnter: { playSfx: 'page' },
        nextNodeId: 'spd_2',
      },
      spd_2: {
        id: 'spd_2',
        speaker: 'damar_batin',
        emotion: 'haru',
        text: 'Di halaman jadwal "Kereta Lokal Kota Lama — Tiba Peron 1 Pukul 17.40", terdapat ratusan tanda centang pensil kecil di setiap hari Jumat selama belasan tahun. Di bawah baris terakhir tertulis rapi: "Jumat ke-614 · Ratna pulang bawa pepes tahu & buku cerita anak."',
        nextNodeId: 'spd_3',
      },
      spd_3: {
        id: 'spd_3',
        speaker: 'pak_darman',
        emotion: 'hangat',
        text: 'Pak Darman merapikan kacamatanya lalu tersenyum teduh melihatku menatap jam saku itu. "Jam kuningan itu dulu selalu saya genggam tiap Jumat sore di bangku peron ini, Nak Damar. Mendiang istri saya, Bu Ratna, mengajar SD di Kota Lama dan selalu pulang naik kereta pukul lima lewat empat puluh."',
        conditionalNext: [
          {
            requiredAnyFlags: ['returned_bookmark', 'found_bookmark'],
            nextNodeId: 'spd_3_bookmark_echo',
          },
        ],
        nextNodeId: 'spd_4',
      },
      spd_3_bookmark_echo: {
        id: 'spd_3_bookmark_echo',
        speaker: 'pak_darman',
        emotion: 'haru',
        echoTag: 'Gema Pembatas Buku Melati Bu Ratna',
        text: 'Pak Darman menepuk saku kemejanya pelan—tempat ia menyimpan pembatas buku yang pernah kutemukan di tepi Danau Senja. "Berkat Nak Damar mengembalikan pembatas buku tulisan tangan Ratna tempo hari, rasanya jadwal Jumat sore di buku tua ini kembali lengkap."',
        nextNodeId: 'spd_4',
      },
      spd_4: {
        id: 'spd_4',
        speaker: 'damar',
        emotion: 'haru',
        text: 'Pak Darman... jadi Bapak membuka lapak buku bekas tepat di Peron 1 ini supaya tetap dekat dengan tempat Bapak dulu menjemput Ibu?',
        nextNodeId: 'spd_5',
      },
      spd_5: {
        id: 'spd_5',
        speaker: 'pak_darman',
        emotion: 'hangat',
        text: 'Awalnya begitu, Nak. Tahun pertama setelah Ratna berpulang, setiap pukul 17.40 kaki saya masih otomatis melangkah ke peron ini. Tapi lama-kelamaan saya perhatikan wajah orang-orang yang turun dari kereta sore—banyak yang keningnya berkerut tegang karena masih memikirkan pekerjaan kantor sampai depan pintu rumah.',
        nextNodeId: 'spd_6',
      },
      spd_6: {
        id: 'spd_6',
        speaker: 'pak_darman',
        emotion: 'tenang',
        text: '"Ratna dulu selalu bilang," lanjut Pak Darman pelan sambil mengelus tutup jam sakunya, "kalau kita pulang membawa satu halaman cerita atau satu dongeng kecil di kepala, suara kita waktu menyapa anak dan pasangan di meja makan pasti jauh lebih lembut."',
        choices: [
          {
            id: 'spd_c1',
            text: '"Kalimat Bu Ratna benar sekali, Pak. Malam ini saya ingin pulang membawa cerita, bukan sisa rapat."',
            echoBadge: 'Kejujuran Hati & Rumah',
            nextNodeId: 'spd_7a',
            effects: {
              kejujuranDiri: 2,
              kehadiranKeluarga: 2,
              setFlags: ['heard_pak_darman_1998_story'],
              journalEntry: {
                id: 'je_pak_darman_1998',
                title: 'Kereta Pukul 17.40 & Jam Saku Pak Darman (1998)',
                body: 'Di Peron 1 Stasiun Senja, Pak Darman menunjukkan buku jadwal kereta 1998 berisi 614 tanda centang Jumat sore saat ia menjemput mendiang istrinya, Bu Ratna. Ia membuka lapak buku di peron agar para pekerja pulang membawa cerita yang melembutkan hati di rumah.',
                chapter: 1,
              },
            },
          },
          {
            id: 'spd_c2',
            text: '"Terima kasih sudah menjaga peron ini tetap hangat, Pak. Saya mau pilihkan satu cerita pendek untuk Kira."',
            echoBadge: 'Janji Dongeng untuk Kira',
            nextNodeId: 'spd_7b',
            effects: {
              kehadiranKeluarga: 3,
              kejujuranDiri: 1,
              setFlags: ['heard_pak_darman_1998_story', 'darman_gifted_kira_fable'],
              journalEntry: {
                id: 'je_pak_darman_1998',
                title: 'Kereta Pukul 17.40 & Jam Saku Pak Darman (1998)',
                body: 'Pak Darman bercerita tentang 614 Jumat sore menjemput Bu Ratna di Peron 1 pukul 17.40. Sebelum aku beranjak, ia menyelipkan selembar dongeng anak lawas peninggalan Bu Ratna untuk kubacakan pada Kira malam ini.',
                chapter: 1,
              },
            },
          },
        ],
      },
      spd_7a: {
        id: 'spd_7a',
        speaker: 'pak_darman',
        emotion: 'hangat',
        text: 'Pak Darman mengangguk lega. "Nah, begitu, Nak Damar. Pekerjaan selalu bisa disambung besok pagi, tapi pukul lima lewat empat puluh hari ini tidak pernah datang dua kali. Hati-hati di jalan pulang ya."',
        onEnter: { playSfx: 'chime' },
      },
      spd_7b: {
        id: 'spd_7b',
        speaker: 'pak_darman',
        emotion: 'ceria',
        text: 'Mata Pak Darman berbinar hangat. Ia mengambil selembar buklet dongeng bergambar perahu bintang dari laci bawahnya. "Bawa ini buat Nak Kira ya—tidak usah bayar. Ratna pasti senang sekali tahu buku kelasnya masih dibacakan sebelum tidur."',
        onEnter: { playSfx: 'chime' },
      },
    },
  },
};
