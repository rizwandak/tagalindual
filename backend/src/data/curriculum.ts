import type { CurriculumUnit } from './types.js';
import { ADVANCED_UNITS_PART_1 } from './curriculum_advanced_1.js';
import { ADVANCED_UNITS_PART_2 } from './curriculum_advanced_2.js';
import { EXTRA_LESSONS_BY_UNIT, EXTRA_VOCAB_BY_UNIT } from './curriculum_reviews.js';
import { THEMATIC_UNITS_PART_1 } from './curriculum_thematic_1.js';
import { THEMATIC_UNITS_PART_2 } from './curriculum_thematic_2.js';

const BASE_CURRICULUM_UNITS: CurriculumUnit[] = [
  // =========================================================================
  // UNIT 1: NOL BANGET — BUNYI, VOKAL & KATA KEMBAR INDO-TAGALOG
  // =========================================================================
  {
    id: 'unit-1',
    order: 1,
    badge: 'UNIT 1',
    title: 'Nol Banget: Bunyi, Vokal & Kata Kembar',
    description:
      'Kuasai pelafalan vokal Tagalog yang mirip Indonesia, bunyi "Ng-" di awal kata, hentian glotal, sapaan hangat, dan kata kembar Austronesia.',
    accent: 'blue',
    guidebook: {
      summary:
        'Kabar baik untuk penutur Bahasa Indonesia: Tagalog dan Indonesia sama-sama rumpun Austronesia! Lima vokal Tagalog (A, I, U, E, O) dibaca persis seperti vokal jelas dalam Bahasa Indonesia—tanpa pelafalan "e pepet" seperti pada kata "elang".',
      culturalBridge:
        'Lebih dari 300 kosakata dasar Tagalog berkerabat langsung dengan Bahasa Indonesia/Melayu: mata, langit, lima, sakit, mahal, bayad (bayar), hingga ako (aku).',
      tips: [
        {
          title: '1. Lima Vokal Jelas (A, I, U, E, O)',
          body: 'Setiap huruf dibaca konsisten apa adanya. Huruf "E" selalu dibaca terang seperti pada kata "enak" atau "sate", bukan "e pepet" seperti "besar".',
          examples: [
            { tl: 'Salamat (sa-LA-mat)', id: 'Terima kasih' },
            { tl: 'Lalaki (la-LA-ki)', id: 'Laki-laki' },
          ],
        },
        {
          title: '2. Bunyi "Ng-" di Awal Kata & Kata "Ng"',
          body: 'Di Indonesia kita punya bunyi "ng" di kata "ngopi" atau "ngantuk". Tagalog sangat sering memakai "Ng-" resmi di awal kata! Khusus kata tunggal "ng" (penanda objek/milik), cara bacanya adalah "nang".',
          examples: [
            { tl: 'Ngipin (NGI-pin)', id: 'Gigi' },
            { tl: 'Ngayon (nga-YON)', id: 'Sekarang' },
          ],
        },
        {
          title: '3. Hentian Glotal (Glottal Stop)',
          body: 'Mirip bunyi hentakan halus di akhir kata "tidak" atau di tengah kata "sa-at". Kata "Oo" (ya) dibaca dua suku kata terpisah: "O-o", bukan "ooo" panjang. Kata "Hindi" (tidak) memiliki hentakan pendek di akhir: "hin-DI\'".',
          examples: [
            { tl: 'Oo (O-o)', id: 'Ya' },
            { tl: "Hindi (hin-DI')", id: 'Tidak / Bukan' },
          ],
        },
      ],
      vocabulary: [
        { tagalog: 'Oo', syllables: 'O · o', indonesian: 'Ya', note: 'Dua vokal terpisah (glottal stop)' },
        { tagalog: 'Hindi', syllables: "hin · DI'", indonesian: 'Tidak / Bukan', note: 'Hentakan halus di akhir' },
        { tagalog: 'Ngipin', syllables: 'NGI · pin', indonesian: 'Gigi', note: 'Bunyi Ng- di awal kata' },
        { tagalog: 'Ngayon', syllables: 'nga · YON', indonesian: 'Sekarang' },
        { tagalog: 'Kumusta', syllables: 'ku · mus · TA', indonesian: 'Apa kabar / Halo', note: 'Dari Spanyol ¿Cómo está?' },
        { tagalog: 'Magandang umaga', syllables: 'ma · gan · DANG u · MA · ga', indonesian: 'Selamat pagi' },
        { tagalog: 'Magandang gabi', syllables: 'ma · gan · DANG ga · BI', indonesian: 'Selamat malam' },
        { tagalog: 'Salamat', syllables: 'sa · LA · mat', indonesian: 'Terima kasih', note: 'Kerabat kata "Selamat"' },
        { tagalog: 'Paalam', syllables: 'pa · A · lam', indonesian: 'Selamat tinggal' },
        { tagalog: 'Ako', syllables: 'a · KO', indonesian: 'Aku / Saya', note: 'Kata kembar: Aku' },
        { tagalog: 'Ikaw', syllables: 'i · KAW', indonesian: 'Engkau / Kamu', note: 'Kata kembar: Engkau' },
        { tagalog: 'Mata', syllables: 'ma · TA', indonesian: 'Mata', note: '100% identik!' },
        { tagalog: 'Langit', syllables: 'LA · ngit', indonesian: 'Langit', note: '100% identik!' },
        { tagalog: 'Bayad', syllables: 'BA · yad', indonesian: 'Bayar / Pembayaran' },
        { tagalog: 'Mahal', syllables: 'ma · HAL', indonesian: 'Mahal / Sayang' },
        { tagalog: 'Sakit', syllables: 'sa · KIT', indonesian: 'Sakit / Nyeri', note: '100% identik!' },
        { tagalog: 'Lima', syllables: 'li · MA', indonesian: 'Lima (5)', note: '100% identik!' },
      ],
    },
    lessons: [
      // ---------------- Unit 1 Lesson 1 ----------------
      {
        id: 'u1-l1',
        unitId: 'unit-1',
        order: 1,
        title: 'Fonetik, Ng- & Glottal Stop',
        subtitle: 'Vokal A-I-U-E-O, Ngipin, Ngayon, Oo & Hindi',
        xpReward: 20,
        questions: [
          {
            id: 'u1-l1-q1',
            lessonId: 'u1-l1',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Oo',
              syllables: 'O · o',
              phoneticHint: 'Dibaca dua suku kata tegas dengan jeda glotal: "O-o" (seperti "sa-at").',
              indonesian: 'Ya',
              cognateNote: 'Vokal O dibaca bulat bersih seperti kata "toko" dalam Bahasa Indonesia.',
              exampleTl: 'Oo, ngayon.',
              exampleId: 'Ya, sekarang.',
              exampleTokens: [
                { tl: 'Oo,', id: 'Ya' },
                { tl: 'ngayon.', id: 'sekarang' },
              ],
            },
          },
          {
            id: 'u1-l1-q2',
            lessonId: 'u1-l1',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Hindi',
              syllables: "hin · DI'",
              phoneticHint: 'Tekanan di suku kedua dengan hentian glotal pendek di ujung (seperti akhiran "tidak").',
              indonesian: 'Tidak / Bukan',
              cognateNote: 'Dipakai baik untuk "tidak" (kata kerja/sifat) maupun "bukan" (kata benda).',
              exampleTl: 'Hindi ngayon.',
              exampleId: 'Tidak sekarang.',
              exampleTokens: [
                { tl: 'Hindi', id: 'Tidak' },
                { tl: 'ngayon.', id: 'sekarang' },
              ],
            },
          },
          {
            id: 'u1-l1-q3',
            lessonId: 'u1-l1',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ngipin',
              syllables: 'NGI · pin',
              phoneticHint: 'Awali langsung dengan dengung "Ng-" seperti kata "ngilu" dalam Bahasa Indonesia.',
              indonesian: 'Gigi',
              cognateNote: 'Bandingkan dengan kata daerah Nusantara "ipen / untu" dan bunyi sengau "ngilu".',
              exampleTl: 'Ngipin at mata.',
              exampleId: 'Gigi dan mata.',
              exampleTokens: [
                { tl: 'Ngipin', id: 'Gigi' },
                { tl: 'at', id: 'dan' },
                { tl: 'mata.', id: 'mata' },
              ],
            },
          },
          {
            id: 'u1-l1-q4',
            lessonId: 'u1-l1',
            order: 4,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ngayon',
              syllables: 'nga · YON',
              phoneticHint: 'Suku pertama "nga" ringan, tekanan jatuh pada "YON".',
              indonesian: 'Sekarang / Hari ini',
              exampleTl: 'Oo, ngayon!',
              exampleId: 'Ya, sekarang!',
              exampleTokens: [
                { tl: 'Oo,', id: 'Ya' },
                { tl: 'ngayon!', id: 'sekarang!' },
              ],
            },
          },
          {
            id: 'u1-l1-q5',
            lessonId: 'u1-l1',
            order: 5,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Dengarkan dan pilih arti dari kata berawalan bunyi "Ng-" ini:',
              audioTl: 'Ngipin',
              promptTokens: [{ tl: 'Ngipin', id: 'Gigi' }],
              options: [
                { id: 'a', label: 'Gigi', sublabel: 'Dibaca: NGI-pin' },
                { id: 'b', label: 'Sekarang', sublabel: 'Ngayon' },
                { id: 'c', label: 'Tidak', sublabel: 'Hindi' },
                { id: 'd', label: 'Ya', sublabel: 'Oo' },
              ],
              correctOptionId: 'a',
              explanation:
                '"Ngipin" berarti gigi. Bunyi "Ng-" di awal kata Tagalog diucapkan persis seperti kata "ngopi" di Bahasa Indonesia.',
            },
          },
          {
            id: 'u1-l1-q6',
            lessonId: 'u1-l1',
            order: 6,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Bagaimana cara mengucapkan kata "Oo" (Ya) dalam bahasa Tagalog?',
              audioTl: 'Oo',
              options: [
                { id: 'a', label: 'Dua suku kata terpisah: "O-o"', sublabel: 'Dengan jeda glotal di tengah', audioTl: 'Oo' },
                { id: 'b', label: 'Satu bunyi panjang: "Oooo"' },
                { id: 'c', label: 'Dibaca seperti huruf U: "Uu"' },
                { id: 'd', label: 'Dibaca "Ow"' },
              ],
              correctOptionId: 'a',
              explanation:
                'Dalam Tagalog, dua vokal berurutan selalu dipisah oleh hentian glotal (glottal stop): "O-o", mirip jeda pada kata Indonesia "sa-at" atau "ta-at".',
            },
          },
          {
            id: 'u1-l1-q7',
            lessonId: 'u1-l1',
            order: 7,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Seret kata Tagalog ke arti Bahasa Indonesia yang tepat:',
              pairs: [
                { id: 'p1', tagalog: 'Oo', indonesian: 'Ya', syllables: 'O·o' },
                { id: 'p2', tagalog: 'Hindi', indonesian: 'Tidak', syllables: "hin·DI'" },
                { id: 'p3', tagalog: 'Ngipin', indonesian: 'Gigi', syllables: 'NGI·pin' },
                { id: 'p4', tagalog: 'Ngayon', indonesian: 'Sekarang', syllables: 'nga·YON' },
              ],
              explanation:
                'Mantap! Empat kata kunci fonetik pertama sudah di tangan: Oo (Ya), Hindi (Tidak), Ngipin (Gigi), dan Ngayon (Sekarang).',
            },
          },
          {
            id: 'u1-l1-q8',
            lessonId: 'u1-l1',
            order: 8,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Tidak sekarang"',
              answer: ['Hindi', 'ngayon'],
              wordBank: ['Hindi', 'ngayon', 'Oo', 'ngipin'],
              blockAudioMap: {
                Hindi: 'Hindi',
                ngayon: 'ngayon',
                Oo: 'Oo',
                ngipin: 'ngipin',
              },
              explanation:
                'Susunan katanya sama persis dengan Bahasa Indonesia! "Hindi" (tidak) + "ngayon" (sekarang).',
            },
          },
          {
            id: 'u1-l1-q9',
            lessonId: 'u1-l1',
            order: 9,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan ucapan Tagalog berikut lalu susun kata yang kamu dengar:',
              audioTl: 'Oo ngayon',
              meaningId: 'Ya, sekarang',
              answer: ['Oo', 'ngayon'],
              wordBank: ['Oo', 'ngayon', 'Hindi', 'ngipin'],
              explanation:
                'Kamu baru saja mengenali jeda glotal "O-o" diikuti bunyi sengau awal "nga-YON"!',
            },
          },
        ],
      },

      // ---------------- Unit 1 Lesson 2 ----------------
      {
        id: 'u1-l2',
        unitId: 'unit-1',
        order: 2,
        title: 'Sapaan Pertama',
        subtitle: 'Kumusta, Magandang umaga/gabi, Salamat, Paalam',
        xpReward: 20,
        questions: [
          {
            id: 'u1-l2-q1',
            lessonId: 'u1-l2',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Kumusta',
              syllables: 'ku · mus · TA',
              phoneticHint: 'Semua vokal U dan A dibaca jelas: ku-mus-TA.',
              indonesian: 'Apa kabar? / Halo!',
              cognateNote: 'Serapan dari bahasa Spanyol "¿Cómo está?", dipakai setiap hari di Filipina.',
              exampleTl: 'Kumusta ka?',
              exampleId: 'Apa kabarmu?',
              exampleTokens: [
                { tl: 'Kumusta', id: 'Apa kabar' },
                { tl: 'ka?', id: 'kamu?' },
              ],
            },
          },
          {
            id: 'u1-l2-q2',
            lessonId: 'u1-l2',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Magandang umaga',
              syllables: 'ma · gan · DANG u · MA · ga',
              phoneticHint: '"Maganda" = indah/baik, ditambah akhiran penghubung "-ng" + "umaga" (pagi).',
              indonesian: 'Selamat pagi',
              cognateNote: 'Secara harfiah berarti "Pagi yang indah!". Untuk malam: ganti "umaga" menjadi "gabi" (Magandang gabi).',
              exampleTl: 'Magandang umaga! Kumusta?',
              exampleId: 'Selamat pagi! Apa kabar?',
              exampleTokens: [
                { tl: 'Magandang', id: 'Indah (selamat)' },
                { tl: 'umaga!', id: 'pagi!' },
                { tl: 'Kumusta?', id: 'Apa kabar?' },
              ],
            },
          },
          {
            id: 'u1-l2-q3',
            lessonId: 'u1-l2',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Salamat',
              syllables: 'sa · LA · mat',
              phoneticHint: 'Tekanan lembut di tengah: sa-LA-mat.',
              indonesian: 'Terima kasih',
              cognateNote: 'Berakar dari kata Arab "salāmat" yang sama dengan kata "Selamat" di Bahasa Indonesia!',
              exampleTl: 'Salamat! Paalam!',
              exampleId: 'Terima kasih! Selamat tinggal!',
              exampleTokens: [
                { tl: 'Salamat!', id: 'Terima kasih!' },
                { tl: 'Paalam!', id: 'Selamat tinggal!' },
              ],
            },
          },
          {
            id: 'u1-l2-q4',
            lessonId: 'u1-l2',
            order: 4,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Apa arti sapaan malam berikut?',
              audioTl: 'Magandang gabi',
              promptTokens: [
                { tl: 'Magandang', id: 'Selamat / indah' },
                { tl: 'gabi', id: 'malam' },
              ],
              options: [
                { id: 'a', label: 'Selamat malam' },
                { id: 'b', label: 'Selamat pagi' },
                { id: 'c', label: 'Terima kasih' },
                { id: 'd', label: 'Selamat tinggal' },
              ],
              correctOptionId: 'a',
              explanation:
                '"Umaga" = pagi, sedangkan "Gabi" = malam. Jadi "Magandang gabi" berarti Selamat malam!',
            },
          },
          {
            id: 'u1-l2-q5',
            lessonId: 'u1-l2',
            order: 5,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan sapaan Tagalog dengan artinya:',
              pairs: [
                { id: 'p1', tagalog: 'Kumusta', indonesian: 'Apa kabar' },
                { id: 'p2', tagalog: 'Salamat', indonesian: 'Terima kasih' },
                { id: 'p3', tagalog: 'Paalam', indonesian: 'Selamat tinggal' },
                { id: 'p4', tagalog: 'Magandang umaga', indonesian: 'Selamat pagi' },
              ],
              explanation:
                'Hati-hati jebakan kata mirip: "Salamat" di Tagalog artinya "Terima kasih" (bukan selamat pagi).',
            },
          },
          {
            id: 'u1-l2-q6',
            lessonId: 'u1-l2',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Ucapkan dalam bahasa Tagalog: "Selamat pagi, terima kasih!"',
              answer: ['Magandang', 'umaga', 'salamat'],
              wordBank: ['Magandang', 'umaga', 'salamat', 'gabi', 'paalam'],
              blockAudioMap: {
                Magandang: 'Magandang',
                umaga: 'umaga',
                salamat: 'salamat',
                gabi: 'gabi',
                paalam: 'paalam',
              },
              explanation:
                '"Magandang umaga" (Selamat pagi) + "salamat" (terima kasih). Mudah diingat!',
            },
          },
          {
            id: 'u1-l2-q7',
            lessonId: 'u1-l2',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'tl_to_id',
              prompt: 'Terjemahkan kalimat sapaan ini ke Bahasa Indonesia:',
              promptAudioTl: 'Magandang gabi, paalam',
              promptTokens: [
                { tl: 'Magandang', id: 'Selamat' },
                { tl: 'gabi,', id: 'malam,' },
                { tl: 'paalam', id: 'selamat tinggal' },
              ],
              answer: ['Selamat', 'malam', 'selamat', 'tinggal'],
              wordBank: ['Selamat', 'malam', 'selamat', 'tinggal', 'pagi', 'kabar'],
              explanation:
                '"Magandang gabi" = Selamat malam, dan "paalam" = selamat tinggal (seakar dengan kata "alam/pamit").',
            },
          },
          {
            id: 'u1-l2-q8',
            lessonId: 'u1-l2',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan lalu susun sapaan Tagalog berikut:',
              audioTl: 'Kumusta salamat',
              meaningId: 'Apa kabar, terima kasih',
              answer: ['Kumusta', 'salamat'],
              wordBank: ['Kumusta', 'salamat', 'Paalam', 'gabi', 'umaga'],
              explanation:
                '"Kumusta" (Apa kabar) dan "Salamat" (Terima kasih) adalah dua kata paling ramah untuk membuka percakapan di Filipina.',
            },
          },
        ],
      },

      // ---------------- Unit 1 Lesson 3 ----------------
      {
        id: 'u1-l3',
        unitId: 'unit-1',
        order: 3,
        title: 'Kata Kembar Austronesia',
        subtitle: 'Ako, Ikaw, Mata, Langit, Bayad, Mahal, Sakit, Lima',
        xpReward: 25,
        questions: [
          {
            id: 'u1-l3-q1',
            lessonId: 'u1-l3',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ako & Ikaw',
              syllables: 'a · KO  /  i · KAW',
              phoneticHint: 'Ako = Aku (huruf U jadi O), Ikaw = Engkau.',
              indonesian: 'Aku & Engkau (Kamu)',
              cognateNote: 'Warisan Austronesia purba! Bunyi akhiran "-u" di Indonesia sering bergeser menjadi "-o" di Tagalog (aku -> ako, batu -> bato).',
              exampleTl: 'Ako at ikaw.',
              exampleId: 'Aku dan kamu.',
              exampleTokens: [
                { tl: 'Ako', id: 'Aku' },
                { tl: 'at', id: 'dan' },
                { tl: 'ikaw.', id: 'kamu.' },
              ],
            },
          },
          {
            id: 'u1-l3-q2',
            lessonId: 'u1-l3',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Mahal & Bayad',
              syllables: 'ma · HAL  /  BA · yad',
              phoneticHint: 'Mahal punya dua makna indah: harga mahal ATAU cinta/sayang!',
              indonesian: 'Mahal/Sayang & Bayar',
              cognateNote: 'Bunyi akhir "-r" di Indonesia sering menjadi "-d" di Tagalog: bayar -> bayad, lapar -> lapad.',
              exampleTl: 'Bayad lima.',
              exampleId: 'Bayar lima.',
              exampleTokens: [
                { tl: 'Bayad', id: 'Bayar' },
                { tl: 'lima.', id: 'lima.' },
              ],
            },
          },
          {
            id: 'u1-l3-q3',
            lessonId: 'u1-l3',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Mata, Langit, Sakit, Lima',
              syllables: 'ma·TA · LA·ngit · sa·KIT · li·MA',
              phoneticHint: 'Keempat kata ini ejaan dan artinya 100% SAMA dengan Bahasa Indonesia!',
              indonesian: 'Mata, Langit, Sakit, Lima',
              cognateNote: 'Kamu otomatis sudah hafal puluhan kata Tagalog tanpa belajar dari nol.',
              exampleTl: 'Sakit ang mata.',
              exampleId: 'Matanya sakit.',
              exampleTokens: [
                { tl: 'Sakit', id: 'Sakit' },
                { tl: 'ang', id: '(penanda subjek)' },
                { tl: 'mata.', id: 'mata.' },
              ],
            },
          },
          {
            id: 'u1-l3-q4',
            lessonId: 'u1-l3',
            order: 4,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Cocokkan kata kembar Tagalog dan Bahasa Indonesia:',
              pairs: [
                { id: 'p1', tagalog: 'Ako', indonesian: 'Aku / Saya' },
                { id: 'p2', tagalog: 'Ikaw', indonesian: 'Engkau / Kamu' },
                { id: 'p3', tagalog: 'Bayad', indonesian: 'Bayar' },
                { id: 'p4', tagalog: 'Langit', indonesian: 'Langit' },
              ],
              explanation:
                'Perhatikan polanya: Aku -> Ako, Engkau -> Ikaw, Bayar -> Bayad, dan Langit tetap Langit!',
            },
          },
          {
            id: 'u1-l3-q5',
            lessonId: 'u1-l3',
            order: 5,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan gelombang kedua kata kembar Austronesia ini:',
              pairs: [
                { id: 'p1', tagalog: 'Mata', indonesian: 'Mata' },
                { id: 'p2', tagalog: 'Sakit', indonesian: 'Sakit' },
                { id: 'p3', tagalog: 'Lima', indonesian: 'Lima' },
                { id: 'p4', tagalog: 'Mahal', indonesian: 'Mahal / Sayang' },
              ],
              explanation:
                'Fakta seru: Di Filipina, "Mahal kita" berarti "Aku sayang kamu" — karena sesuatu yang disayang itu berharga (mahal)!',
            },
          },
          {
            id: 'u1-l3-q6',
            lessonId: 'u1-l3',
            order: 6,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Sopir jeepney di Manila berkata "Bayad po!". Kata "Bayad" berkerabat dengan kata Indonesia...',
              audioTl: 'Bayad',
              promptTokens: [{ tl: 'Bayad', id: 'Bayar / ongkos' }],
              options: [
                { id: 'a', label: 'Bayar (uang ongkos)' },
                { id: 'b', label: 'Bayang' },
                { id: 'c', label: 'Banyak' },
                { id: 'd', label: 'Baru' },
              ],
              correctOptionId: 'a',
              explanation:
                'Tepat! Saat naik angkot ikonik Filipina (Jeepney), penumpang mengoper uang sambil berkata "Bayad po!" (Bayar, Pak/Bu!).',
            },
          },
          {
            id: 'u1-l3-q7',
            lessonId: 'u1-l3',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Aku dan kamu"',
              answer: ['Ako', 'at', 'ikaw'],
              wordBank: ['Ako', 'at', 'ikaw', 'lima', 'langit'],
              blockAudioMap: {
                Ako: 'Ako',
                at: 'at',
                ikaw: 'ikaw',
                lima: 'lima',
                langit: 'langit',
              },
              explanation:
                'Kata hubung "at" berarti "dan". Jadi "Ako at ikaw" = Aku dan kamu.',
            },
          },
          {
            id: 'u1-l3-q8',
            lessonId: 'u1-l3',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan kalimat kata kembar ini lalu susun:',
              audioTl: 'Lima ang mata',
              meaningId: 'Matanya ada lima',
              answer: ['Lima', 'ang', 'mata'],
              wordBank: ['Lima', 'ang', 'mata', 'sakit', 'langit'],
              explanation:
                'Luar biasa! Kamu sudah melihat sekilas kata kecil "ang" sebelum kata benda — kita akan menguasainya penuh di Unit 3.',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // UNIT 2: KATA GANTI & PERKENALAN DIRI
  // =========================================================================
  {
    id: 'unit-2',
    order: 2,
    badge: 'UNIT 2',
    title: 'Kata Ganti & Perkenalan Diri',
    description:
      'Bedakan "Kita" vs "Kami" yang sama persis dengan Bahasa Indonesia, dan perkenalkan nama serta asal negaramu dengan percaya diri.',
    accent: 'red',
    guidebook: {
      summary:
        'Keunggulan besar orang Indonesia saat belajar Tagalog: pembedaan antara "Kita" (termasuk lawan bicara) dan "Kami" (tidak termasuk lawan bicara) sama persis! Hanya saja posisinya terbalik unik pada satu kata: "Tayo" = Kita, dan "Kami" = Kami.',
      culturalBridge:
        'Tagalog sering menaruh predikat di depan kalimat (pola Predikat + Subjek). Misalnya untuk bilang "Saya berasal dari Indonesia", urutannya adalah "Taga-Indonesia ako" (Berasal-dari-Indonesia saya).',
      tips: [
        {
          title: '1. Tayo (Kita) vs Kami (Kami)',
          body: 'Penutur bahasa Inggris sering bingung membedakan inklusif dan eksklusif, tapi bagi orang Indonesia ini mudah sekali: "Tayo" = Kita (aku + kamu), sedangkan "Kami" = Kami (aku + teman-temanku, tanpa kamu).',
          examples: [
            { tl: 'Tayo ay kaibigan.', id: 'Kita adalah teman (aku & kamu).' },
            { tl: 'Taga-Indonesia kami.', id: 'Kami berasal dari Indonesia.' },
          ],
        },
        {
          title: '2. Ikaw vs Ka (Dua Bentuk "Kamu")',
          body: '"Ikaw" dipakai di awal kalimat atau berdiri sendiri. Jika berada di tengah/belakang kata lain, ia berubah menjadi bentuk ringkas "ka".',
          examples: [
            { tl: 'Ikaw at ako.', id: 'Kamu dan aku. (di depan)' },
            { tl: 'Kumusta ka?', id: 'Apa kabar kamu? (di belakang)' },
          ],
        },
        {
          title: '3. Penanda Nama Orang "Si" & Awalan Asal "Taga-"',
          body: 'Persis seperti Bahasa Indonesia kuno/dongeng ("Si Kancil", "Si Budi"), Tagalog wajib memakai "si" sebelum nama orang! Dan awalan "Taga-" berarti "berasal dari".',
          examples: [
            { tl: 'Ako si Budi.', id: 'Saya (adalah) Budi.' },
            { tl: 'Ano ang pangalan mo?', id: 'Siapa (apa) namamu?' },
          ],
        },
      ],
      vocabulary: [
        { tagalog: 'Ako', syllables: 'a · KO', indonesian: 'Saya / Aku' },
        { tagalog: 'Ikaw / Ka', syllables: 'i · KAW / ka', indonesian: 'Kamu (di awal / di belakang)' },
        { tagalog: 'Siya', syllables: 'si · YA', indonesian: 'Dia (laki-laki maupun perempuan)', note: 'Netral gender seperti "Dia"!' },
        { tagalog: 'Tayo', syllables: 'TA · yo', indonesian: 'Kita (termasuk kamu)' },
        { tagalog: 'Kami', syllables: 'ka · MI', indonesian: 'Kami (tidak termasuk kamu)', note: '100% sama dengan Indonesia!' },
        { tagalog: 'Si', syllables: 'si', indonesian: 'Penanda nama orang (Si...)' },
        { tagalog: 'Taga-Indonesia', syllables: 'ta · ga · in · do · NE · sya', indonesian: 'Berasal dari Indonesia' },
        { tagalog: 'Pangalan', syllables: 'pa · NGA · lan', indonesian: 'Nama', note: 'Kerabat kata Jawa/Sunda "ngaran/aran"' },
        { tagalog: 'Mo', syllables: 'mo', indonesian: '-mu / milikmu' },
        { tagalog: 'Ano', syllables: 'a · NO', indonesian: 'Apa (dipakai juga untuk menanyakan nama)' },
      ],
    },
    lessons: [
      // ---------------- Unit 2 Lesson 1 ----------------
      {
        id: 'u2-l1',
        unitId: 'unit-2',
        order: 1,
        title: 'Kata Ganti Dasar',
        subtitle: 'Ako, Ikaw/Ka, Siya, Tayo & Kami',
        xpReward: 25,
        questions: [
          {
            id: 'u2-l1-q1',
            lessonId: 'u2-l1',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Siya',
              syllables: 'si · YA',
              phoneticHint: 'Dibaca cepat hampir menyatu seperti "sya".',
              indonesian: 'Dia',
              cognateNote: 'Sama seperti kata "Dia" di Bahasa Indonesia, "Siya" tidak membedakan laki-laki atau perempuan (netral gender).',
              exampleTl: 'Ako, ikaw, at siya.',
              exampleId: 'Aku, kamu, dan dia.',
              exampleTokens: [
                { tl: 'Ako,', id: 'Aku,' },
                { tl: 'ikaw,', id: 'kamu,' },
                { tl: 'at', id: 'dan' },
                { tl: 'siya.', id: 'dia.' },
              ],
            },
          },
          {
            id: 'u2-l1-q2',
            lessonId: 'u2-l1',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Tayo & Kami',
              syllables: 'TA · yo  /  ka · MI',
              phoneticHint: 'Tayo = Kita (termasuk kamu). Kami = Kami (tanpa kamu).',
              indonesian: 'Kita & Kami',
              cognateNote: 'Kata "Kami" di Tagalog artinya 100% identik dengan "Kami" di Bahasa Indonesia!',
              exampleTl: 'Masaya tayo!',
              exampleId: 'Kita bahagia!',
              exampleTokens: [
                { tl: 'Masaya', id: 'Bahagia / senang' },
                { tl: 'tayo!', id: 'kita!' },
              ],
            },
          },
          {
            id: 'u2-l1-q3',
            lessonId: 'u2-l1',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ikaw vs Ka',
              syllables: 'i · KAW  /  ka',
              phoneticHint: 'Pakai "Ikaw" di awal kalimat, pakai "ka" setelah predikat.',
              indonesian: 'Kamu (dua posisi)',
              exampleTl: 'Kumusta ka?',
              exampleId: 'Apa kabarmu? (Apa kabar kamu?)',
              exampleTokens: [
                { tl: 'Kumusta', id: 'Apa kabar' },
                { tl: 'ka?', id: 'kamu?' },
              ],
            },
          },
          {
            id: 'u2-l1-q4',
            lessonId: 'u2-l1',
            order: 4,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan kata ganti Tagalog dengan Bahasa Indonesia:',
              pairs: [
                { id: 'p1', tagalog: 'Siya', indonesian: 'Dia' },
                { id: 'p2', tagalog: 'Tayo', indonesian: 'Kita (termasuk kamu)' },
                { id: 'p3', tagalog: 'Kami', indonesian: 'Kami (tanpa kamu)' },
                { id: 'p4', tagalog: 'Ako', indonesian: 'Saya / Aku' },
              ],
              explanation:
                'Ingat kunci emasnya: "Kami" tetap "Kami", sedangkan "Kita" adalah "Tayo"!',
            },
          },
          {
            id: 'u2-l1-q5',
            lessonId: 'u2-l1',
            order: 5,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Kamu dan temanmu berbicara kepada orang Filipina tentang rombonganmu (tanpa lawan bicara). Kata apa yang tepat?',
              options: [
                { id: 'a', label: 'Kami', sublabel: 'Eksklusif (tanpa lawan bicara)', audioTl: 'Kami' },
                { id: 'b', label: 'Tayo', sublabel: 'Inklusif (termasuk lawan bicara)', audioTl: 'Tayo' },
                { id: 'c', label: 'Siya', sublabel: 'Dia', audioTl: 'Siya' },
                { id: 'd', label: 'Ikaw', sublabel: 'Kamu', audioTl: 'Ikaw' },
              ],
              correctOptionId: 'a',
              explanation:
                'Persis seperti Bahasa Indonesia! Saat lawan bicara tidak ikut dihitung, gunakan "Kami".',
            },
          },
          {
            id: 'u2-l1-q6',
            lessonId: 'u2-l1',
            order: 6,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Pilih kata yang tepat untuk melengkapi sapaan: "Kumusta ___?" (Apa kabarmu?)',
              audioTl: 'Kumusta ka',
              options: [
                { id: 'a', label: 'ka', sublabel: 'Bentuk "kamu" setelah kata lain', audioTl: 'ka' },
                { id: 'b', label: 'ikaw', sublabel: 'Dipakai di awal kalimat', audioTl: 'ikaw' },
                { id: 'c', label: 'ako', sublabel: 'Saya', audioTl: 'ako' },
                { id: 'd', label: 'kami', sublabel: 'Kami', audioTl: 'kami' },
              ],
              correctOptionId: 'a',
              explanation:
                'Karena berada setelah kata "Kumusta", kita wajib memakai bentuk ringkas "ka" (bukan "Kumusta ikaw").',
            },
          },
          {
            id: 'u2-l1-q7',
            lessonId: 'u2-l1',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Aku, kamu, dan dia"',
              answer: ['Ako', 'ikaw', 'at', 'siya'],
              wordBank: ['Ako', 'ikaw', 'at', 'siya', 'kami', 'hindi'],
              blockAudioMap: {
                Ako: 'Ako',
                ikaw: 'ikaw',
                at: 'at',
                siya: 'siya',
                kami: 'kami',
                hindi: 'hindi',
              },
              explanation:
                'Dalam daftar subjek mandiri, kita memakai "ikaw" (bukan "ka"): Ako, ikaw, at siya.',
            },
          },
          {
            id: 'u2-l1-q8',
            lessonId: 'u2-l1',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan lalu susun kata ganti yang disebutkan:',
              audioTl: 'Kami at siya',
              meaningId: 'Kami dan dia',
              answer: ['Kami', 'at', 'siya'],
              wordBank: ['Kami', 'at', 'siya', 'Tayo', 'ako'],
              explanation:
                'Tepat! "Kami at siya" = Kami dan dia.',
            },
          },
        ],
      },

      // ---------------- Unit 2 Lesson 2 ----------------
      {
        id: 'u2-l2',
        unitId: 'unit-2',
        order: 2,
        title: 'Memperkenalkan Diri',
        subtitle: 'Ako si..., Taga-Indonesia ako, Ano ang pangalan mo?',
        xpReward: 30,
        questions: [
          {
            id: 'u2-l2-q1',
            lessonId: 'u2-l2',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ako si Sari',
              syllables: 'a · KO si SA · ri',
              phoneticHint: 'Gunakan penanda "si" tepat sebelum nama orang.',
              indonesian: 'Saya (adalah) Sari',
              cognateNote: 'Tagalog tidak butuh kata "adalah" di sini! Cukup "Ako" + "si" + [Nama].',
              exampleTl: 'Kumusta! Ako si Sari.',
              exampleId: 'Halo! Saya Sari.',
              exampleTokens: [
                { tl: 'Kumusta!', id: 'Halo!' },
                { tl: 'Ako', id: 'Saya' },
                { tl: 'si', id: '(penanda nama)' },
                { tl: 'Sari.', id: 'Sari.' },
              ],
            },
          },
          {
            id: 'u2-l2-q2',
            lessonId: 'u2-l2',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Taga-Indonesia ako',
              syllables: 'ta · ga · in · do · NE · sya a · KO',
              phoneticHint: 'Awalan "Taga-" = berasal dari. Predikat ditaruh di depan sebelum "ako".',
              indonesian: 'Saya berasal dari Indonesia',
              cognateNote: 'Kalau berasal dari Manila: "Taga-Maynila ako". Mudah sekali mengganti kotanya!',
              exampleTl: 'Taga-Indonesia kami.',
              exampleId: 'Kami berasal dari Indonesia.',
              exampleTokens: [
                { tl: 'Taga-Indonesia', id: 'Berasal dari Indonesia' },
                { tl: 'kami.', id: 'kami.' },
              ],
            },
          },
          {
            id: 'u2-l2-q3',
            lessonId: 'u2-l2',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ano ang pangalan mo?',
              syllables: 'a · NO ang pa · NGA · lan mo',
              phoneticHint: 'Secara harfiah: "Apa (ano) nama (ang pangalan) milikmu (mo)?"',
              indonesian: 'Siapa namamu?',
              cognateNote: 'Di Indonesia kita bertanya "Siapa namamu?", tapi di Tagalog memakai "Ano" (Apa) seperti bahasa Inggris "What is your name?". Kata "mo" berkerabat langsung dengan akhiran "-mu"!',
              exampleTl: 'Ano ang pangalan mo?',
              exampleId: 'Siapa namamu?',
              exampleTokens: [
                { tl: 'Ano', id: 'Apa' },
                { tl: 'ang', id: '(penanda topik)' },
                { tl: 'pangalan', id: 'nama' },
                { tl: 'mo?', id: '-mu?' },
              ],
            },
          },
          {
            id: 'u2-l2-q4',
            lessonId: 'u2-l2',
            order: 4,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Apa arti kalimat perkenalan berikut?',
              audioTl: 'Taga-Indonesia ako',
              promptTokens: [
                { tl: 'Taga-Indonesia', id: 'Berasal dari Indonesia' },
                { tl: 'ako', id: 'saya' },
              ],
              options: [
                { id: 'a', label: 'Saya berasal dari Indonesia' },
                { id: 'b', label: 'Saya pergi ke Indonesia' },
                { id: 'c', label: 'Bahasa Indonesia itu mudah' },
                { id: 'd', label: 'Siapa nama orang Indonesia itu?' },
              ],
              correctOptionId: 'a',
              explanation:
                'Awalan "Taga-" diikuti nama tempat selalu berarti "berasal dari / penduduk asli tempat tersebut".',
            },
          },
          {
            id: 'u2-l2-q5',
            lessonId: 'u2-l2',
            order: 5,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Cocokkan potongan penting perkenalan diri ini:',
              pairs: [
                { id: 'p1', tagalog: 'Pangalan', indonesian: 'Nama' },
                { id: 'p2', tagalog: 'Mo', indonesian: '-mu / milikmu' },
                { id: 'p3', tagalog: 'Taga-Maynila', indonesian: 'Asal Manila' },
                { id: 'p4', tagalog: 'Ano', indonesian: 'Apa' },
              ],
              explanation:
                'Perhatikan betapa dekatnya "mo" dengan "-mu" dalam Bahasa Indonesia ("pangalan mo" = namamu)!',
            },
          },
          {
            id: 'u2-l2-q6',
            lessonId: 'u2-l2',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Tanyakan dalam bahasa Tagalog: "Siapa namamu?"',
              answer: ['Ano', 'ang', 'pangalan', 'mo'],
              wordBank: ['Ano', 'ang', 'pangalan', 'mo', 'ako', 'si'],
              blockAudioMap: {
                Ano: 'Ano',
                ang: 'ang',
                pangalan: 'pangalan',
                mo: 'mo',
                ako: 'ako',
                si: 'si',
              },
              explanation:
                'Rumus emas menanyakan nama: "Ano ang pangalan mo?" (Apa + penanda topik + nama + -mu).',
            },
          },
          {
            id: 'u2-l2-q7',
            lessonId: 'u2-l2',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Perkenalkan diri: "Saya Budi. Saya berasal dari Indonesia."',
              answer: ['Ako', 'si', 'Budi', 'Taga-Indonesia', 'ako'],
              wordBank: ['Ako', 'si', 'Budi', 'Taga-Indonesia', 'ako', 'mo', 'kami'],
              blockAudioMap: {
                Ako: 'Ako',
                si: 'si',
                Budi: 'Budi',
                'Taga-Indonesia': 'Taga-Indonesia',
                ako: 'ako',
                mo: 'mo',
                kami: 'kami',
              },
              explanation:
                'Jangan lupa kata kecil "si" sebelum nama orang: "Ako si Budi. Taga-Indonesia ako."',
            },
          },
          {
            id: 'u2-l2-q8',
            lessonId: 'u2-l2',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan kalimat perkenalan ini dan susun kata-katanya:',
              audioTl: 'Taga-Indonesia kami',
              meaningId: 'Kami berasal dari Indonesia',
              answer: ['Taga-Indonesia', 'kami'],
              wordBank: ['Taga-Indonesia', 'kami', 'ako', 'tayo', 'siya'],
              explanation:
                'Sempurna! Sekarang kamu sudah siap memperkenalkan diri saat mendarat di Manila.',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // UNIT 3: TULANG PUNGGUNG KALIMAT (PENANDA ANG, NG, SA)
  // =========================================================================
  {
    id: 'unit-3',
    order: 3,
    badge: 'UNIT 3',
    title: 'Tulang Punggung Kalimat: Ang, Ng, Sa',
    description:
      'Rahasia terbesar tata bahasa Tagalog ada di tiga kata pendek ini: "Ang" (topik/itu), "Ng" (objek/milik), dan "Sa" (di/ke/pada).',
    accent: 'gold',
    guidebook: {
      summary:
        'Jika Bahasa Indonesia bergantung pada urutan kata S-P-O, Tagalog bergantung pada 3 penanda peran (markers) di depan kata benda: ANG, NG (dibaca "nang"), dan SA. Begitu paham tiga kata ini, 70% struktur kalimat Tagalog langsung terbuka!',
      culturalBridge:
        'Bayangkan "Ang" seperti akhiran "-nya / itu" yang menunjuk pemeran utama kalimat, "Ng" seperti kepemilikan atau objek tak tentu, dan "Sa" persis gabungan kata depan "di / ke / kepada" dalam Bahasa Indonesia.',
      tips: [
        {
          title: '1. Penanda Topik "Ang" (... itu)',
          body: 'Ditaruh sebelum kata benda umum yang menjadi topik/subjek spesifik kalimat. Untuk nama orang, padanannya adalah "Si" yang sudah kita pelajari.',
          examples: [
            { tl: 'Ang bata', id: 'Anak itu (topik)' },
            { tl: 'Malaki ang bahay.', id: 'Rumah itu besar. (Besar + rumah itu)' },
          ],
        },
        {
          title: '2. Penanda Objek & Kepemilikan "Ng" (dibaca: NANG)',
          body: 'Meski ditulis dua huruf "n-g", kata ini SELALU dibaca "nang"! Ia punya dua tugas utama: (a) menyatakan kepemilikan ("milik/dari"), dan (b) menandai objek dari kata kerja.',
          examples: [
            { tl: 'Bahay ng guro', id: 'Rumah (milik) guru' },
            { tl: 'Tubig ng bata', id: 'Air milik anak itu' },
          ],
        },
        {
          title: '3. Penanda Tempat & Arah "Sa" (di / ke / pada)',
          body: 'Satu kata serbaguna! "Sa" bisa berarti "di", "ke", atau "kepada" tergantung konteks kalimatnya.',
          examples: [
            { tl: 'Sa bahay', id: 'Di rumah / ke rumah' },
            { tl: 'Sa Maynila', id: 'Di Manila / ke Manila' },
          ],
        },
      ],
      vocabulary: [
        { tagalog: 'Ang', syllables: 'ang', indonesian: 'Penanda topik/subjek (... itu)' },
        { tagalog: 'Ng', syllables: 'nang', indonesian: 'Penanda milik / objek', note: 'Wajib dibaca "NANG"!' },
        { tagalog: 'Sa', syllables: 'sa', indonesian: 'Di / Ke / Pada (penanda tempat & arah)' },
        { tagalog: 'Bata', syllables: "BA · ta'", indonesian: 'Anak kecil' },
        { tagalog: 'Aso', syllables: 'A · so', indonesian: 'Anjing', note: 'Kerabat kata daerah Nusantara "asu"!' },
        { tagalog: 'Bahay', syllables: 'BA · hay', indonesian: 'Rumah', note: 'Kerabat kata "balai"' },
        { tagalog: 'Guro', syllables: 'GU · ro', indonesian: 'Guru', note: 'Kata kembar: Guru!' },
        { tagalog: 'Tubig', syllables: 'TU · big', indonesian: 'Air' },
        { tagalog: 'Maynila', syllables: 'may · NI · la', indonesian: 'Manila (ibu kota Filipina)' },
        { tagalog: 'Malaki', syllables: 'ma · la · KI', indonesian: 'Besar' },
      ],
    },
    lessons: [
      // ---------------- Unit 3 Lesson 1 ----------------
      {
        id: 'u3-l1',
        unitId: 'unit-3',
        order: 1,
        title: "Penanda Topik 'Ang'",
        subtitle: 'Ang bata, Ang aso, Ang bahay',
        xpReward: 25,
        questions: [
          {
            id: 'u3-l1-q1',
            lessonId: 'u3-l1',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ang bata & Ang aso',
              syllables: 'ang BA · ta  /  ang A · so',
              phoneticHint: '"Ang" menandai kata benda spesifik sebagai topik pembicaraan.',
              indonesian: 'Anak itu & Anjing itu',
              cognateNote: 'Kata "aso" berkerabat dekat dengan kata bahasa Jawa/Bali/ daerah Nusantara "asu" (anjing).',
              exampleTl: 'Masaya ang bata.',
              exampleId: 'Anak itu senang.',
              exampleTokens: [
                { tl: 'Masaya', id: 'Senang' },
                { tl: 'ang', id: '(penanda topik)' },
                { tl: 'bata.', id: 'anak itu.' },
              ],
            },
          },
          {
            id: 'u3-l1-q2',
            lessonId: 'u3-l1',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Ang bahay',
              syllables: 'ang BA · hay',
              phoneticHint: 'Bahay = rumah. "Malaki ang bahay" = Rumah itu besar.',
              indonesian: 'Rumah itu',
              cognateNote: '"Bahay" seakar dengan kata Bahasa Indonesia "Balai" (bangunan/rumah berkumpul).',
              exampleTl: 'Malaki ang bahay.',
              exampleId: 'Rumah itu besar.',
              exampleTokens: [
                { tl: 'Malaki', id: 'Besar' },
                { tl: 'ang', id: '(penanda topik)' },
                { tl: 'bahay.', id: 'rumah itu.' },
              ],
            },
          },
          {
            id: 'u3-l1-q3',
            lessonId: 'u3-l1',
            order: 3,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan frasa berpenanda "Ang" dengan artinya:',
              pairs: [
                { id: 'p1', tagalog: 'Ang bata', indonesian: 'Anak itu' },
                { id: 'p2', tagalog: 'Ang aso', indonesian: 'Anjing itu' },
                { id: 'p3', tagalog: 'Ang bahay', indonesian: 'Rumah itu' },
                { id: 'p4', tagalog: 'Malaki', indonesian: 'Besar' },
              ],
              explanation:
                '"Ang" selalu membuat kata benda menjadi spesifik (tertentu), mirip tambahan "... itu" di Bahasa Indonesia.',
            },
          },
          {
            id: 'u3-l1-q4',
            lessonId: 'u3-l1',
            order: 4,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Dalam kalimat "Malaki ang bahay", apa fungsi kata "ang"?',
              audioTl: 'Malaki ang bahay',
              promptTokens: [
                { tl: 'Malaki', id: 'Besar' },
                { tl: 'ang', id: '(penanda topik)' },
                { tl: 'bahay', id: 'rumah itu' },
              ],
              options: [
                { id: 'a', label: 'Menandai "bahay" (rumah) sebagai subjek/topik kalimat' },
                { id: 'b', label: 'Menyatakan kata kerja masa lalu' },
                { id: 'c', label: 'Berarti "di dalam"' },
                { id: 'd', label: 'Berarti "tidak"' },
              ],
              correctOptionId: 'a',
              explanation:
                'Betul! Di Tagalog sifatnya disebut dulu ("Malaki" = besar), lalu topiknya ditandai dengan "ang" ("ang bahay" = rumah itu).',
            },
          },
          {
            id: 'u3-l1-q5',
            lessonId: 'u3-l1',
            order: 5,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Rumah itu besar" (pola: Besar + rumah itu)',
              answer: ['Malaki', 'ang', 'bahay'],
              wordBank: ['Malaki', 'ang', 'bahay', 'aso', 'si'],
              blockAudioMap: {
                Malaki: 'Malaki',
                ang: 'ang',
                bahay: 'bahay',
                aso: 'aso',
                si: 'si',
              },
              explanation:
                'Ingat: "si" hanya untuk nama orang, sedangkan benda umum seperti "bahay" wajib memakai "ang"!',
            },
          },
          {
            id: 'u3-l1-q6',
            lessonId: 'u3-l1',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Anjing itu mahal"',
              answer: ['Mahal', 'ang', 'aso'],
              wordBank: ['Mahal', 'ang', 'aso', 'bata', 'bahay'],
              blockAudioMap: {
                Mahal: 'Mahal',
                ang: 'ang',
                aso: 'aso',
                bata: 'bata',
                bahay: 'bahay',
              },
              explanation:
                '"Mahal" (mahal/disayang) + "ang aso" (anjing itu). Pola Predikat + Ang + Topik ini sangat konsisten!',
            },
          },
          {
            id: 'u3-l1-q7',
            lessonId: 'u3-l1',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'tl_to_id',
              prompt: 'Terjemahkan kalimat ini ke Bahasa Indonesia:',
              promptAudioTl: 'Malaki ang aso',
              promptTokens: [
                { tl: 'Malaki', id: 'Besar' },
                { tl: 'ang', id: '(topik)' },
                { tl: 'aso', id: 'anjing itu' },
              ],
              answer: ['Anjing', 'itu', 'besar'],
              wordBank: ['Anjing', 'itu', 'besar', 'Rumah', 'anak'],
              explanation:
                '"Malaki ang aso" diterjemahkan secara alami menjadi "Anjing itu besar".',
            },
          },
          {
            id: 'u3-l1-q8',
            lessonId: 'u3-l1',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan frasa Tagalog ini lalu susun:',
              audioTl: 'Ang bata at ang aso',
              meaningId: 'Anak itu dan anjing itu',
              answer: ['Ang', 'bata', 'at', 'ang', 'aso'],
              wordBank: ['Ang', 'bata', 'at', 'ang', 'aso', 'bahay'],
              explanation:
                'Hebat! Kamu menangkap dua penanda topik sekaligus: "Ang bata at ang aso".',
            },
          },
        ],
      },

      // ---------------- Unit 3 Lesson 2 ----------------
      {
        id: 'u3-l2',
        unitId: 'unit-3',
        order: 2,
        title: "Penanda Milik & Objek 'Ng'",
        subtitle: 'Bahay ng guro, Tubig ng bata',
        xpReward: 25,
        questions: [
          {
            id: 'u3-l2-q1',
            lessonId: 'u3-l2',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Bahay ng guro',
              syllables: 'BA · hay nang GU · ro',
              phoneticHint: 'PENTING: Kata dua huruf "ng" selalu dibaca "NANG"!',
              indonesian: 'Rumah guru (rumah milik guru)',
              cognateNote: '"Guro" adalah kata kembar dari "Guru"! Urutan kepemilikannya sama persis dengan Indonesia: Rumah + (ng) + guru.',
              exampleTl: 'Malaki ang bahay ng guro.',
              exampleId: 'Rumah guru itu besar.',
              exampleTokens: [
                { tl: 'Malaki', id: 'Besar' },
                { tl: 'ang', id: '(topik)' },
                { tl: 'bahay', id: 'rumah' },
                { tl: 'ng', id: '(milik)' },
                { tl: 'guro.', id: 'guru.' },
              ],
            },
          },
          {
            id: 'u3-l2-q2',
            lessonId: 'u3-l2',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Tubig ng bata',
              syllables: 'TU · big nang BA · ta',
              phoneticHint: 'Tubig (air) + ng (milik) + bata (anak).',
              indonesian: 'Air milik anak itu',
              exampleTl: 'Tubig ng bata ito.',
              exampleId: 'Ini air milik anak itu.',
              exampleTokens: [
                { tl: 'Tubig', id: 'Air' },
                { tl: 'ng', id: 'milik' },
                { tl: 'bata', id: 'anak' },
                { tl: 'ito.', id: 'ini.' },
              ],
            },
          },
          {
            id: 'u3-l2-q3',
            lessonId: 'u3-l2',
            order: 3,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Bagaimana cara melafalkan kata penanda dua huruf "ng" dalam kalimat "Bahay ng guro"?',
              audioTl: 'Bahay ng guro',
              options: [
                { id: 'a', label: 'Dibaca "nang"', sublabel: 'Selalu diucapkan penuh dengan vokal A' },
                { id: 'b', label: 'Dengung "nggg" tanpa vokal' },
                { id: 'c', label: 'Dibaca "en-ge"' },
                { id: 'd', label: 'Tidak dibaca (bisu)' },
              ],
              correctOptionId: 'a',
              explanation:
                'Wajib diingat setiap pembelajar Tagalog: kata berdiri sendiri "ng" selalu dilafalkan "NANG".',
            },
          },
          {
            id: 'u3-l2-q4',
            lessonId: 'u3-l2',
            order: 4,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan kata dan frasa kepemilikan berikut:',
              pairs: [
                { id: 'p1', tagalog: 'Guro', indonesian: 'Guru' },
                { id: 'p2', tagalog: 'Tubig', indonesian: 'Air' },
                { id: 'p3', tagalog: 'Bahay ng guro', indonesian: 'Rumah guru' },
                { id: 'p4', tagalog: 'Aso ng bata', indonesian: 'Anjing anak itu' },
              ],
              explanation:
                'Rumusnya semudah Bahasa Indonesia, hanya disisipi "ng" di tengah: [Benda] + ng + [Pemilik].',
            },
          },
          {
            id: 'u3-l2-q5',
            lessonId: 'u3-l2',
            order: 5,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Air anak itu"',
              answer: ['Tubig', 'ng', 'bata'],
              wordBank: ['Tubig', 'ng', 'bata', 'ang', 'guro'],
              blockAudioMap: {
                Tubig: 'Tubig',
                ng: 'nang',
                bata: 'bata',
                ang: 'ang',
                guro: 'guro',
              },
              explanation:
                '"Tubig" (air) + "ng" (milik) + "bata" (anak itu). Jangan tertukar dengan "ang"!',
            },
          },
          {
            id: 'u3-l2-q6',
            lessonId: 'u3-l2',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun kalimat utuh: "Rumah guru itu besar"',
              answer: ['Malaki', 'ang', 'bahay', 'ng', 'guro'],
              wordBank: ['Malaki', 'ang', 'bahay', 'ng', 'guro', 'tubig'],
              blockAudioMap: {
                Malaki: 'Malaki',
                ang: 'ang',
                bahay: 'bahay',
                ng: 'nang',
                guro: 'guro',
                tubig: 'tubig',
              },
              explanation:
                'Lihat kerja sama "ang" dan "ng": "Malaki" (besar) + "ang bahay" (rumah itu -> topik) + "ng guro" (milik guru)!',
            },
          },
          {
            id: 'u3-l2-q7',
            lessonId: 'u3-l2',
            order: 7,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Apa arti dari frasa "Pangalan ng guro"?',
              audioTl: 'Pangalan ng guro',
              promptTokens: [
                { tl: 'Pangalan', id: 'Nama' },
                { tl: 'ng', id: 'milik' },
                { tl: 'guro', id: 'guru' },
              ],
              options: [
                { id: 'a', label: 'Nama guru' },
                { id: 'b', label: 'Guru baru' },
                { id: 'c', label: 'Rumah guru' },
                { id: 'd', label: 'Siapa gurumu?' },
              ],
              correctOptionId: 'a',
              explanation:
                'Kamu menggabungkan kosakata Unit 2 ("Pangalan" = nama) dengan penanda Unit 3 ("ng guro" = milik guru)!',
            },
          },
          {
            id: 'u3-l2-q8',
            lessonId: 'u3-l2',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan frasa kepemilikan ini lalu susun:',
              audioTl: 'Aso ng guro',
              meaningId: 'Anjing milik guru',
              answer: ['Aso', 'ng', 'guro'],
              wordBank: ['Aso', 'ng', 'guro', 'ang', 'bahay'],
              explanation:
                'Telingamu sudah peka: bunyi "nang" ditulis sebagai "ng" -> "Aso ng guro"!',
            },
          },
        ],
      },

      // ---------------- Unit 3 Lesson 3 ----------------
      {
        id: 'u3-l3',
        unitId: 'unit-3',
        order: 3,
        title: "Penanda Tempat & Arah 'Sa'",
        subtitle: 'Sa Maynila, Sa bahay',
        xpReward: 30,
        questions: [
          {
            id: 'u3-l3-q1',
            lessonId: 'u3-l3',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Sa bahay',
              syllables: 'sa BA · hay',
              phoneticHint: '"Sa" mewakili kata depan "di", "ke", atau "pada" sekaligus.',
              indonesian: 'Di rumah / Ke rumah',
              exampleTl: 'Ako ay nasa bahay / Sa bahay ako.',
              exampleId: 'Saya di rumah.',
              exampleTokens: [
                { tl: 'Sa', id: 'Di / ke' },
                { tl: 'bahay', id: 'rumah' },
                { tl: 'ako.', id: 'saya.' },
              ],
            },
          },
          {
            id: 'u3-l3-q2',
            lessonId: 'u3-l3',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Sa Maynila',
              syllables: 'sa may · NI · la',
              phoneticHint: 'Dalam bahasa Tagalog asli, kota Manila disebut "Maynila" (berarti "tempat yang ada tanaman nila").',
              indonesian: 'Di Manila / Ke Manila',
              cognateNote: '"May" = ada, "nila" = pohon nila/indigo!',
              exampleTl: 'Bahay sa Maynila.',
              exampleId: 'Rumah di Manila.',
              exampleTokens: [
                { tl: 'Bahay', id: 'Rumah' },
                { tl: 'sa', id: 'di' },
                { tl: 'Maynila.', id: 'Manila.' },
              ],
            },
          },
          {
            id: 'u3-l3-q3',
            lessonId: 'u3-l3',
            order: 3,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Uji penguasaan 3 penanda utama Tagalog (Ang, Ng, Sa):',
              pairs: [
                { id: 'p1', tagalog: 'Ang bahay', indonesian: 'Rumah itu (topik)' },
                { id: 'p2', tagalog: 'Ng guro', indonesian: 'Milik guru' },
                { id: 'p3', tagalog: 'Sa bahay', indonesian: 'Di / ke rumah' },
                { id: 'p4', tagalog: 'Sa Maynila', indonesian: 'Di / ke Manila' },
              ],
              explanation:
                'Tiga pilar kalimat Tagalog sudah lengkap: ANG (topik), NG (milik/objek), dan SA (tempat/arah)!',
            },
          },
          {
            id: 'u3-l3-q4',
            lessonId: 'u3-l3',
            order: 4,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Apa terjemahan yang tepat untuk "Ang bahay sa Maynila"?',
              audioTl: 'Ang bahay sa Maynila',
              promptTokens: [
                { tl: 'Ang', id: '(topik)' },
                { tl: 'bahay', id: 'rumah itu' },
                { tl: 'sa', id: 'di' },
                { tl: 'Maynila', id: 'Manila' },
              ],
              options: [
                { id: 'a', label: 'Rumah yang di Manila itu' },
                { id: 'b', label: 'Saya berasal dari Manila' },
                { id: 'c', label: 'Manila itu rumah besar' },
                { id: 'd', label: 'Guru dari Manila' },
              ],
              correctOptionId: 'a',
              explanation:
                '"Ang bahay" (rumah itu) + "sa Maynila" (di Manila).',
            },
          },
          {
            id: 'u3-l3-q5',
            lessonId: 'u3-l3',
            order: 5,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Rumah guru di Manila"',
              answer: ['Bahay', 'ng', 'guro', 'sa', 'Maynila'],
              wordBank: ['Bahay', 'ng', 'guro', 'sa', 'Maynila', 'aso'],
              blockAudioMap: {
                Bahay: 'Bahay',
                ng: 'nang',
                guro: 'guro',
                sa: 'sa',
                Maynila: 'Maynila',
                aso: 'aso',
              },
              explanation:
                'Kombinasi mulus! "Bahay ng guro" (Rumah milik guru) + "sa Maynila" (di Manila).',
            },
          },
          {
            id: 'u3-l3-q6',
            lessonId: 'u3-l3',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Di rumah sekarang"',
              answer: ['Sa', 'bahay', 'ngayon'],
              wordBank: ['Sa', 'bahay', 'ngayon', 'ng', 'ang'],
              blockAudioMap: {
                Sa: 'Sa',
                bahay: 'bahay',
                ngayon: 'ngayon',
                ng: 'nang',
                ang: 'ang',
              },
              explanation:
                '"Sa bahay" (di rumah) + "ngayon" (sekarang). Ringkas dan langsung dipakai sehari-hari!',
            },
          },
          {
            id: 'u3-l3-q7',
            lessonId: 'u3-l3',
            order: 7,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Penanda mana yang harus mengisi titik-titik: "Sa Indonesia at ___ Maynila" (Di Indonesia dan di Manila)?',
              options: [
                { id: 'a', label: 'sa', sublabel: 'Penanda tempat (di / ke)', audioTl: 'sa' },
                { id: 'b', label: 'si', sublabel: 'Penanda nama orang', audioTl: 'si' },
                { id: 'c', label: 'ako', sublabel: 'Saya', audioTl: 'ako' },
                { id: 'd', label: 'mo', sublabel: 'Milikmu', audioTl: 'mo' },
              ],
              correctOptionId: 'a',
              explanation:
                'Nama kota dan negara selalu memakai penanda lokasi "sa" untuk arti "di / ke".',
            },
          },
          {
            id: 'u3-l3-q8',
            lessonId: 'u3-l3',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan kalimat gabungan 3 penanda ini lalu susun:',
              audioTl: 'Ang aso ng bata sa bahay',
              meaningId: 'Anjing milik anak itu di rumah',
              answer: ['Ang', 'aso', 'ng', 'bata', 'sa', 'bahay'],
              wordBank: ['Ang', 'aso', 'ng', 'bata', 'sa', 'bahay', 'guro'],
              explanation:
                'Selamat! Kamu baru saja menyusun kalimat lengkap berisi ANG + NG + SA sekaligus!',
            },
          },
        ],
      },
    ],
  },

  // =========================================================================
  // UNIT 4: AKTIVITAS HARIAN & KULINER
  // =========================================================================
  {
    id: 'unit-4',
    order: 4,
    badge: 'UNIT 4',
    title: 'Aktivitas Harian & Kuliner',
    description:
      'Pesan makanan lezat, tanyakan harga di warung lokal, dan rangkai kalimat utuh dengan kata kerja fokus pelaku (-um- / ma-).',
    accent: 'emerald',
    guidebook: {
      summary:
        'Saatnya mempraktikkan semua fondasi ke situasi nyata di meja makan dan aktivitas harian! Kamu juga akan berkenalan dengan sisipan ajaib "-um-" yang mengubah akar kata seperti "kain" (makan) dan "inom" (minum) menjadi kata kerja aktif.',
      culturalBridge:
        'Sama seperti orang Indonesia, orang Filipina punya prinsip "belum makan kalau belum makan nasi" (Kanin)! Kata dasar "kain" (makan) dan "inom" (minum) juga masih satu leluhur dengan bahasa-bahasa Austronesia di Sulawesi dan Maluku.',
      tips: [
        {
          title: '1. Kuliner & Belanja: Masarap & Magkano ito?',
          body: '"Masarap" artinya enak/lezat (kerabat kata "sedap"!). Untuk menanyakan harga barang apa pun sambil menunjuknya, cukup katakan "Magkano ito?" (Berapa harga ini?).',
          examples: [
            { tl: 'Masarap ang kanin!', id: 'Nasinya enak!' },
            { tl: 'Magkano ito?', id: 'Berapa harga ini?' },
          ],
        },
        {
          title: '2. Sisipan Fokus Pelaku "-um-" & Awalan "Ma-"',
          body: 'Sisipan "-um-" diselipkan tepat setelah konsonan pertama (atau di depan jika diawali vokal): Kain -> K-um-ain (makan), Punta -> P-um-unta (pergi), Inom -> Um-inom (minum). Untuk tidur, gunakan awalan "Ma-": Tulog -> Matulog!',
          examples: [
            { tl: 'Kain -> Kumain', id: 'Makan (aktif / sudah makan)' },
            { tl: 'Inom -> Uminom', id: 'Minum' },
            { tl: 'Tulog -> Matulog', id: 'Tidur' },
          ],
        },
        {
          title: '3. Rumus Kalimat Utuh: Kata Kerja + Pelaku + Objek/Tempat',
          body: 'Tagalog meletakkan aksi di paling depan: [Kata Kerja] + [Pelaku (ako/siya)] + [ng Objek / sa Tempat].',
          examples: [
            { tl: 'Kumain ako ng kanin.', id: 'Saya makan nasi. (Makan + saya + [objek] nasi)' },
            { tl: 'Pumunta siya sa Maynila.', id: 'Dia pergi ke Manila.' },
          ],
        },
      ],
      vocabulary: [
        { tagalog: 'Tubig', syllables: 'TU · big', indonesian: 'Air' },
        { tagalog: 'Kanin', syllables: 'KA · nin', indonesian: 'Nasi (matang)' },
        { tagalog: 'Kain', syllables: 'KA · in', indonesian: 'Makan (kata dasar)' },
        { tagalog: 'Masarap', syllables: 'ma · sa · RAP', indonesian: 'Enak / Sedap', note: 'Kerabat kata "Sedap"!' },
        { tagalog: 'Magkano ito?', syllables: 'mag · KA · no i · TO', indonesian: 'Berapa harga ini?' },
        { tagalog: 'Kumain', syllables: 'ku · MA · in', indonesian: 'Makan (kata kerja pelaku)' },
        { tagalog: 'Uminom', syllables: 'u · mi · NOM', indonesian: 'Minum', note: 'Kerabat kata "Minum"!' },
        { tagalog: 'Matulog', syllables: 'ma · TU · log', indonesian: 'Tidur', note: 'Kerabat kata daerah "turu / tidur"' },
        { tagalog: 'Pumunta', syllables: 'pu · mun · TA', indonesian: 'Pergi' },
        { tagalog: 'Ito', syllables: 'i · TO', indonesian: 'Ini', note: 'Hati-hati: "Ito" di Tagalog artinya INI (bukan itu)!' },
      ],
    },
    lessons: [
      // ---------------- Unit 4 Lesson 1 ----------------
      {
        id: 'u4-l1',
        unitId: 'unit-4',
        order: 1,
        title: 'Makanan, Minuman & Harga',
        subtitle: 'Tubig, Kanin, Kain, Masarap, Magkano ito?',
        xpReward: 25,
        questions: [
          {
            id: 'u4-l1-q1',
            lessonId: 'u4-l1',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Kanin & Tubig',
              syllables: 'KA · nin  /  TU · big',
              phoneticHint: 'Dua pesanan wajib di restoran Filipina: Kanin (nasi) dan Tubig (air).',
              indonesian: 'Nasi & Air',
              cognateNote: 'Kalau beras mentah disebut "bigas" (kerabat kata "beras"!), sedangkan nasi matang disebut "kanin".',
              exampleTl: 'Kanin at tubig, salamat!',
              exampleId: 'Nasi dan air, terima kasih!',
              exampleTokens: [
                { tl: 'Kanin', id: 'Nasi' },
                { tl: 'at', id: 'dan' },
                { tl: 'tubig,', id: 'air,' },
                { tl: 'salamat!', id: 'terima kasih!' },
              ],
            },
          },
          {
            id: 'u4-l1-q2',
            lessonId: 'u4-l1',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Kain & Masarap',
              syllables: 'KA · in  /  ma · sa · RAP',
              phoneticHint: '"Kain tayo!" adalah ajakan ramah orang Filipina: "Ayo kita makan!"',
              indonesian: 'Makan & Enak (Sedap)',
              cognateNote: 'Perhatikan kemiripan "ma-SARAP" dengan kata Indonesia "SEDAP" (pergeseran bunyi d <-> r)! Hati-hati juga: "kain" di Tagalog artinya makan, bukan kain baju.',
              exampleTl: 'Kain tayo! Masarap ito!',
              exampleId: 'Ayo kita makan! Ini enak!',
              exampleTokens: [
                { tl: 'Kain', id: 'Makan' },
                { tl: 'tayo!', id: 'kita!' },
                { tl: 'Masarap', id: 'Enak' },
                { tl: 'ito!', id: 'ini!' },
              ],
            },
          },
          {
            id: 'u4-l1-q3',
            lessonId: 'u4-l1',
            order: 3,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Magkano ito?',
              syllables: 'mag · KA · no i · TO',
              phoneticHint: 'Waspada false friend: "Ito" di Tagalog artinya INI (bukan itu)!',
              indonesian: 'Berapa harga ini?',
              cognateNote: 'Kalimat paling berguna saat berbelanja kuliner jalanan atau oleh-oleh di Filipina.',
              exampleTl: 'Kumusta, magkano ito?',
              exampleId: 'Halo, berapa harga ini?',
              exampleTokens: [
                { tl: 'Kumusta,', id: 'Halo,' },
                { tl: 'magkano', id: 'berapa harga' },
                { tl: 'ito?', id: 'ini?' },
              ],
            },
          },
          {
            id: 'u4-l1-q4',
            lessonId: 'u4-l1',
            order: 4,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan kosakata kuliner berikut:',
              pairs: [
                { id: 'p1', tagalog: 'Kanin', indonesian: 'Nasi' },
                { id: 'p2', tagalog: 'Tubig', indonesian: 'Air' },
                { id: 'p3', tagalog: 'Masarap', indonesian: 'Enak / Sedap' },
                { id: 'p4', tagalog: 'Kain', indonesian: 'Makan' },
              ],
              explanation:
                'Ingat dua jebakan lucu bagi orang Indonesia: "Kain" = Makan (bukan kain tekstil), dan "Ito" = Ini (bukan itu)!',
            },
          },
          {
            id: 'u4-l1-q5',
            lessonId: 'u4-l1',
            order: 5,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Teman Filipinamu menyodorkan sepiring Adobo hangat lalu berkata: "Kain tayo!" Apa maksudnya?',
              audioTl: 'Kain tayo',
              promptTokens: [
                { tl: 'Kain', id: 'Makan' },
                { tl: 'tayo', id: 'kita' },
              ],
              options: [
                { id: 'a', label: 'Ayo kita makan!' },
                { id: 'b', label: 'Kain bajumu bagus!' },
                { id: 'c', label: 'Makanannya mahal!' },
                { id: 'd', label: 'Berapa harga nasi ini?' },
              ],
              correctOptionId: 'a',
              explanation:
                '"Kain tayo!" (Makan kita!) adalah keramahan khas budaya Filipina setiap kali seseorang sedang makan dan melihatmu lewat.',
            },
          },
          {
            id: 'u4-l1-q6',
            lessonId: 'u4-l1',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun pujian ini dalam bahasa Tagalog: "Nasinya enak!"',
              answer: ['Masarap', 'ang', 'kanin'],
              wordBank: ['Masarap', 'ang', 'kanin', 'tubig', 'magkano'],
              blockAudioMap: {
                Masarap: 'Masarap',
                ang: 'ang',
                kanin: 'kanin',
                tubig: 'tubig',
                magkano: 'magkano',
              },
              explanation:
                'Kembali memakai rumus Unit 3: Sifat ("Masarap") + Topik ("ang kanin") = Nasinya enak!',
            },
          },
          {
            id: 'u4-l1-q7',
            lessonId: 'u4-l1',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Tanyakan ke penjual: "Berapa harga ini? Mahal?"',
              answer: ['Magkano', 'ito', 'Mahal'],
              wordBank: ['Magkano', 'ito', 'Mahal', 'kanin', 'hindi'],
              blockAudioMap: {
                Magkano: 'Magkano',
                ito: 'ito',
                Mahal: 'Mahal',
                kanin: 'kanin',
                hindi: 'hindi',
              },
              explanation:
                'Praktis sekali! "Magkano ito? Mahal?" bisa langsung kamu pakai di pasar oleh-oleh Manila.',
            },
          },
          {
            id: 'u4-l1-q8',
            lessonId: 'u4-l1',
            order: 8,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Dengarkan kalimat di restoran ini lalu susun:',
              audioTl: 'Magkano ang kanin at tubig',
              meaningId: 'Berapa harga nasi dan air?',
              answer: ['Magkano', 'ang', 'kanin', 'at', 'tubig'],
              wordBank: ['Magkano', 'ang', 'kanin', 'at', 'tubig', 'masarap'],
              explanation:
                'Luar biasa! "Magkano ang kanin at tubig?" = Berapa harga nasi dan airnya?',
            },
          },
        ],
      },

      // ---------------- Unit 4 Lesson 2 ----------------
      {
        id: 'u4-l2',
        unitId: 'unit-4',
        order: 2,
        title: 'Kata Kerja Fokus Pelaku',
        subtitle: 'Kumain, Uminom, Matulog, Pumunta dalam kalimat utuh',
        xpReward: 35,
        questions: [
          {
            id: 'u4-l2-q1',
            lessonId: 'u4-l2',
            order: 1,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Kumain & Uminom',
              syllables: 'ku · MA · in  /  u · mi · NOM',
              phoneticHint: 'Kain + sisipan -um- = Kumain (makan). Inom + awalan um- = Uminom (minum).',
              indonesian: 'Makan & Minum (kata kerja aktif)',
              cognateNote: 'Setelah kata kerja fokus pelaku, objek makanannya ditandai oleh "ng" (dibaca nang): Kumain ako ng kanin!',
              exampleTl: 'Kumain ako ng kanin.',
              exampleId: 'Saya makan nasi.',
              exampleTokens: [
                { tl: 'Kumain', id: 'Makan' },
                { tl: 'ako', id: 'saya' },
                { tl: 'ng', id: '(penanda objek)' },
                { tl: 'kanin.', id: 'nasi.' },
              ],
            },
          },
          {
            id: 'u4-l2-q2',
            lessonId: 'u4-l2',
            order: 2,
            type: 'intro',
            payload: {
              type: 'intro',
              tagalog: 'Matulog & Pumunta',
              syllables: 'ma · TU · log  /  pu · mun · TA',
              phoneticHint: 'Matulog = tidur. Punta + sisipan -um- = Pumunta (pergi).',
              indonesian: 'Tidur & Pergi',
              cognateNote: 'Untuk keterangan tempat ("di rumah" / "ke Manila"), pasangkan dengan penanda "sa" dari Unit 3!',
              exampleTl: 'Pumunta siya sa Maynila.',
              exampleId: 'Dia pergi ke Manila.',
              exampleTokens: [
                { tl: 'Pumunta', id: 'Pergi' },
                { tl: 'siya', id: 'dia' },
                { tl: 'sa', id: 'ke' },
                { tl: 'Maynila.', id: 'Manila.' },
              ],
            },
          },
          {
            id: 'u4-l2-q3',
            lessonId: 'u4-l2',
            order: 3,
            type: 'match_drop',
            payload: {
              type: 'match_drop',
              instruction: 'Pasangkan 4 kata kerja fokus pelaku ini dengan artinya:',
              pairs: [
                { id: 'p1', tagalog: 'Kumain', indonesian: 'Makan' },
                { id: 'p2', tagalog: 'Uminom', indonesian: 'Minum' },
                { id: 'p3', tagalog: 'Matulog', indonesian: 'Tidur' },
                { id: 'p4', tagalog: 'Pumunta', indonesian: 'Pergi' },
              ],
              explanation:
                'Empat aktivitas harian terpenting sudah kamu kuasai: Kumain, Uminom, Matulog, dan Pumunta!',
            },
          },
          {
            id: 'u4-l2-q4',
            lessonId: 'u4-l2',
            order: 4,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Apa arti dari kalimat lengkap berikut?',
              audioTl: 'Uminom ako ng tubig',
              promptTokens: [
                { tl: 'Uminom', id: 'Minum' },
                { tl: 'ako', id: 'saya' },
                { tl: 'ng', id: '(objek)' },
                { tl: 'tubig', id: 'air' },
              ],
              options: [
                { id: 'a', label: 'Saya minum air' },
                { id: 'b', label: 'Saya makan nasi' },
                { id: 'c', label: 'Air anak itu habis' },
                { id: 'd', label: 'Dia tidur di rumah' },
              ],
              correctOptionId: 'a',
              explanation:
                'Perhatikan struktur alaminya: [Aksi: Uminom] + [Pelaku: ako] + [Penanda objek: ng] + [Objek: tubig].',
            },
          },
          {
            id: 'u4-l2-q5',
            lessonId: 'u4-l2',
            order: 5,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun kalimat utuh: "Saya makan nasi"',
              answer: ['Kumain', 'ako', 'ng', 'kanin'],
              wordBank: ['Kumain', 'ako', 'ng', 'kanin', 'sa', 'tubig'],
              blockAudioMap: {
                Kumain: 'Kumain',
                ako: 'ako',
                ng: 'nang',
                kanin: 'kanin',
                sa: 'sa',
                tubig: 'tubig',
              },
              explanation:
                'Inilah kalimat mahakarya Unit 4: "Kumain ako ng kanin" (Makan + saya + [objek] + nasi)!',
            },
          },
          {
            id: 'u4-l2-q6',
            lessonId: 'u4-l2',
            order: 6,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Dia pergi ke Manila"',
              answer: ['Pumunta', 'siya', 'sa', 'Maynila'],
              wordBank: ['Pumunta', 'siya', 'sa', 'Maynila', 'ng', 'matulog'],
              blockAudioMap: {
                Pumunta: 'Pumunta',
                siya: 'siya',
                sa: 'sa',
                Maynila: 'Maynila',
                ng: 'nang',
                matulog: 'matulog',
              },
              explanation:
                'Untuk arah/tujuan ("ke Manila"), kita memakai penanda lokasi "sa": Pumunta siya sa Maynila.',
            },
          },
          {
            id: 'u4-l2-q7',
            lessonId: 'u4-l2',
            order: 7,
            type: 'sentence_builder',
            payload: {
              type: 'sentence_builder',
              direction: 'id_to_tl',
              prompt: 'Susun dalam bahasa Tagalog: "Kita tidur di rumah"',
              answer: ['Matulog', 'tayo', 'sa', 'bahay'],
              wordBank: ['Matulog', 'tayo', 'sa', 'bahay', 'uminom', 'ng'],
              blockAudioMap: {
                Matulog: 'Matulog',
                tayo: 'tayo',
                sa: 'sa',
                bahay: 'bahay',
                uminom: 'uminom',
                ng: 'nang',
              },
              explanation:
                '"Matulog tayo sa bahay" juga berfungsi sebagai ajakan halus: "Ayo kita tidur di rumah".',
            },
          },
          {
            id: 'u4-l2-q8',
            lessonId: 'u4-l2',
            order: 8,
            type: 'multiple_choice',
            payload: {
              type: 'multiple_choice',
              prompt: 'Penanda apa yang tepat untuk objek makanan dalam kalimat "Kumain kami ___ kanin" (Kami makan nasi)?',
              options: [
                { id: 'a', label: 'ng (dibaca: nang)', sublabel: 'Penanda objek tak tentu', audioTl: 'nang' },
                { id: 'b', label: 'si', sublabel: 'Penanda nama orang', audioTl: 'si' },
                { id: 'c', label: 'ka', sublabel: 'Kamu', audioTl: 'ka' },
                { id: 'd', label: 'taga', sublabel: 'Berasal dari', audioTl: 'taga' },
              ],
              correctOptionId: 'a',
              explanation:
                'Tepat! Selain berarti "milik", kata "ng" (nang) menandai objek langsung dari kata kerja berimbuhan "-um-".',
            },
          },
          {
            id: 'u4-l2-q9',
            lessonId: 'u4-l2',
            order: 9,
            type: 'listening',
            payload: {
              type: 'listening',
              prompt: 'Tantangan penutup! Dengarkan kalimat utuh ini lalu susun:',
              audioTl: 'Kumain ako ng kanin sa bahay',
              meaningId: 'Saya makan nasi di rumah',
              answer: ['Kumain', 'ako', 'ng', 'kanin', 'sa', 'bahay'],
              wordBank: ['Kumain', 'ako', 'ng', 'kanin', 'sa', 'bahay', 'tubig'],
              explanation:
                'Mabuhay! Kamu berhasil merangkai kata kerja, kata ganti, objek ("ng kanin"), dan lokasi ("sa bahay") dari nol banget!',
            },
          },
        ],
      },
    ],
  },
];

export const CURRICULUM_UNITS: CurriculumUnit[] = [
  ...BASE_CURRICULUM_UNITS,
  ...ADVANCED_UNITS_PART_1,
  ...ADVANCED_UNITS_PART_2,
  ...THEMATIC_UNITS_PART_1,
  ...THEMATIC_UNITS_PART_2,
].map((unit) => {
  const extraLessons = EXTRA_LESSONS_BY_UNIT[unit.id] ?? [];
  const extraVocab = EXTRA_VOCAB_BY_UNIT[unit.id] ?? [];
  return {
    ...unit,
    guidebook:
      extraVocab.length > 0
        ? { ...unit.guidebook, vocabulary: [...unit.guidebook.vocabulary, ...extraVocab] }
        : unit.guidebook,
    lessons: [...unit.lessons, ...extraLessons].sort((a, b) => a.order - b.order),
  };
});

export function getOrderedLessons() {
  return CURRICULUM_UNITS.slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((u) => u.lessons.slice().sort((a, b) => a.order - b.order));
}

export function findLessonById(lessonId: string) {
  for (const unit of CURRICULUM_UNITS) {
    const lesson = unit.lessons.find((l) => l.id === lessonId);
    if (lesson) return { unit, lesson };
  }
  return null;
}

export function findUnitById(unitId: string) {
  return CURRICULUM_UNITS.find((u) => u.id === unitId) ?? null;
}
