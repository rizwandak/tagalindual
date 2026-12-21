# Tagalindual — Design Direction

Read by antislop (`antislop-ui`) before any UI work. Written by hand from the product's identity.

## Who and what
Aplikasi belajar Tagalog untuk penutur Indonesia, ramah anak dan pemula. Dua negara serumpun Austronesia: itu satu-satunya cerita visual produk ini.

## Dials
- **Liveliness: tinggi.** Ceria, penuh warna, taktil. Ini produk belajar anak, bukan dashboard.
- **Rhythm: bervariasi.** Banner unit, peta jalur, kartu soal, dan layar selesai punya komposisi berbeda.
- **Motion: sedang, tanpa loop.** Gerak hanya saat ada pemicu (tap, jawaban, pindah langkah). Tidak ada pulse/bounce abadi. `prefers-reduced-motion` mematikan semuanya.

## Palette (2 inti + 1 aksen, merah/hijau hanya untuk status)
| Peran | Warna | Dipakai untuk |
|---|---|---|
| Inti 1 — Biru Filipina | `#0038A8` | aksi utama, banner, teks penting |
| Inti 2 — Krem hangat | `#FFF8E7` | latar halaman (netral) |
| Aksen — Emas Matahari | `#FCD116` | momen kunci: tombol "mulai", XP, mahkota, bintang |
| Status — Merah / Hijau | `#CE1126` / `#16A34A` | nyawa & salah / benar & lulus. Merah juga dipakai di bendera Indonesia (maskot Sari) |

## Tipografi
- Judul: **Baloo 2** (bulat, tebal, ramah anak). Alasan: karakter produk ceria, bukan default Inter.
- Isi: **Nunito** (terbaca jelas, ujung membulat selaras dengan Baloo).

## Bentuk & radius (satu set kecil)
- Kontrol (tombol, input, opsi): `rounded-2xl` (16px).
- Kartu & banner: `rounded-3xl` (24px).
- Pil penuh: hanya chip kecil (XP, streak).
- **Heksagon** untuk node pelajaran: bentuk koin/lencana permainan, membedakan node dari tombol biasa.
- **Sudut terpotong (chamfer)** hanya di banner unit: nuansa HUD futuristik di satu tempat, bukan di mana-mana.

## Pola (identitas, bukan tekstur kosong)
- `pat-rays` — sinar matahari 8 bilah, dari bendera Filipina. Banner unit biru/emas.
- `pat-kawung` — kawung batik, dari Indonesia. Banner unit merah/hijau.
- `pat-banig` — anyaman tikar banig Filipina. Header buku panduan, layar selesai.
- `pat-doodle` — bentuk-bentuk kecil (lingkaran, segitiga, plus, kelok) di latar krem: dunia gambar anak, sangat tipis.

## Kaca cair (liquid glass), dosis tipis
Maksimal **2 elemen per layar**: bilah atas (TopBar / bar pelajaran) dan lembar umpan balik di pelajaran. Semua lain solid. Kaca tipis: blur 14px, border 1px putih, highlight dalam 1px.

## Bayangan, glow
- Bayangan = penanda ketinggian. Kartu datar; hanya node aktif, lembar umpan balik, dialog yang terangkat.
- Glow: hanya node pelajaran yang sedang aktif.

## Maskot
Dua anak, tokoh produk (bukan ilustrasi stok): **Sari** (Indonesia, kucir dua, kaus merah) dan **Juan** (Filipina, jambul, kaus biru dengan lencana matahari). Mereka menyapa, bereaksi pada jawaban benar/salah, bisa dicolek (suara cicit + sapaan Tagalog). Mood: `happy`, `cheer`, `think`, `sad`.

## Suara (ramai tapi bisa dimatikan)
Semua sintetis Web Audio. Klik/tap global, geser halaman, bunyi terkunci, benar/salah/combo berlapis, tepuk tangan di layar sempurna, cicit maskot. Ada tombol Efek Suara di menu untuk mematikan semuanya.

## Larangan lokal
Tanpa emoji di teks UI, tanpa panah dekoratif di tombol, tanpa badge eyebrow di atas H1, tanpa titik status dekoratif, tanpa glow/gradient pelangi.
