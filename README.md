# ☀️ Tagalindual — Belajar Bahasa Tagalog dari Bahasa Indonesia (Beginner hingga Grand Mastery)

**Tagalindual** adalah aplikasi web pembelajaran bahasa **Tagalog (Filipino)** interaktif yang dirancang khusus dari sudut pandang penutur **Bahasa Indonesia** — memanfaatkan jembatan kata kembar (*cognates*) rumpun Austronesia, **suara neural asli Filipina (`fil-PH-BlessicaNeural` & `fil-PH-AngeloNeural`)**, mekanika kuis **Drag & Drop**, sistem **Mastery 100%**, serta **Evaluasi Rekap Kumulatif** di setiap akhir unit agar materi tidak mudah terlupakan.

Proyek ini disusun dalam dua folder mandiri (`frontend/` dan `backend/`) yang siap di-deploy secara terpisah ke **Vercel**.

---

## ✨ Fitur Unggulan

- **📱 Installable PWA & Login Ringkas Cukup Nama:**
  - Dilengkapi Web App Manifest (`manifest.webmanifest`), ikon PNG/SVG, Service Worker (`sw.js`), dan tombol **Install Aplikasi** langsung di layar agar bisa dipasang di Home Screen Android, iOS, maupun Desktop layaknya aplikasi native.
  - Halaman sambutan `/login` cukup meminta **nama panggilan saja** (tanpa password/registrasi rumit), lengkap dengan pratinjau suara *"Kumusta! Ako si [Nama]!"*, lalu otomatis tersimpan ke profil Supabase & `localStorage`.
- **🎙️ Pelafalan Neural Asli Filipina (Bukan Robotik):**
  - Menggunakan *Native Filipino Neural Voice* (`Ate Blessica` & `Kuya Angelo` — dapat diganti langsung dari TopBar) melalui endpoint serverless `/api/tts` dan Vite middleware lokal, lengkap dengan *client-side Blob cache* instan dan fallback otomatis ke Web Speech API saat offline.
  - Dua mode kecepatan di seluruh aplikasi: **Normal (`1.0x`)** dengan animasi gelombang *soundwave equalizer* dan **Lambat / Kura-kura (`0.6x`)** untuk mendengar tiap suku kata, ditambah *interactive word tap/hover tooltip* per kata dan Web Audio API SFX (*combo chime*, *click*, *buzz*, *fanfare*).
- **📚 12 Unit Lengkap (46 Sub-Unit / Lesson · 300+ Langkah Interaktif):**
  - **Unit 1–4 (Fondasi Beginner):** Fonetik vokal, bunyi `Ng-` & *glottal stop*, sapaan harian, kata kembar Austronesia, kata ganti (*tayo* vs *kami*), keluarga (*nanay, tatay, kuya, ate*), penanda kalimat (`ang`, `ng`, `sa`), kuliner, rasa, & kata kerja `-um-`.
  - **Unit 5–8 (Intermediate → Advanced Tata Bahasa):** Mesin waktu aspek kata kerja (reduplikasi sudah/sedang/akan), *May/Wala*, *Gusto/Ayaw*, perekat `na/-ng`, kata tanya 5W+1H, klitik kesopanan (`po, opo, ba, na, pa`), **Sistem Fokus Austronesia** (`-in-`, `-an`, `i-` + `ko/mo/niya/ni`), imbuhan kemampuan (`maka-/ma-`), permintaan halus `paki-`, kausatif `magpa-`, dan konjungsi majemuk (`kapag, kung, kahit, sana`).
  - **Unit 9–12 (Pengayaan Kosakata Tematik Dunia Nyata):**
    - **Unit 9 — Di Dalam Rumah:** *Mesa* (meja), *upuan/silya* (kursi), *pinto* (pintu), *bintana* (jendela), kamar, dapur, kasur, bantal, lampu, kunci, serta preposisi letak (*nasaan / nasa ibabaw, ilalim, loob*).
    - **Unit 10 — Angka, Warna, Pasar & Kota:** Hitungan kembar Austronesia (*isa–sampu, libo*), *mura* vs *mahal*, tawar-menawar di *palengke*, warna pakaian, arah jalan, & naik *Jeepney* (*"Para po!"*).
    - **Unit 11 — Tubuh, Kesehatan, Alam & Emosi:** Anatomi tubuh kembar (*ulo, ilong, tainga*), keluhan ke dokter & obat (*gamot*), cuaca tropis (*ulan/umuulan, hangin, buwan*), perasaan, & larangan *"Huwag!"*.
    - **Unit 12 — Kantor, Digital & Ujian Grand Master:** Lingkungan kerja (*trabaho, opisina, tapos na*), komunikasi digital, nama hari, dan Ujian Akbar 12 Unit.
- **🛡️ Sistem Mastery 100% & Evaluasi Rekap Anti-Lupa:**
  - Setiap soal yang dijawab salah otomatis diantrekan kembali di akhir sesi (*retry queue*) hingga dijawab benar.
  - Pelajaran dan **Unit berikutnya hanya terbuka apabila seluruh sub-unit serta Ujian Evaluasi Rekap pada unit saat ini mencapai skor 100%**.
- **🎉 Antarmuka Playful, Taktil 3D & Mobile-First Responsive:**
  - Palet 60-30-10 Filipina–Indonesia (`#FFFFFF`/`#F8FAFC`, Biru Filipina `#0038A8`, Merah `#CE1126`, Emas Matahari `#FCD116`, Hijau `#16A34A`), tombol 3D taktil minimal `48px` (*Fitts's Law*), *Combo Streak Counter*, meriam *confetti* saat *Perpekto 100%*, animasi GSAP, Framer Motion, `@dnd-kit`, dan smooth scroll `lenis`.

---

## 🗂️ Arsitektur & Tech Stack

```text
tagalindual/
├── frontend/   # Vite 8, React 19, TypeScript, Tailwind CSS v4, TanStack Router & Query,
│               # Radix UI + CVA (shadcn style), @dnd-kit, Framer Motion, GSAP, Lenis, Neural TTS
└── backend/    # Hono.js Serverless API, Drizzle ORM, PostgreSQL (Supabase / Neon), Neural TTS
```

---

## 🚀 Cara Menjalankan di Localhost

### Opsi A — Langsung Main Tanpa Setup Database (Automatic `localStorage` Fallback)
Apabila `VITE_API_URL` dikosongkan, frontend otomatis menyimpan progres XP, Daily Streak, Hearts, dan skor Mastery 100% di `localStorage`, sementara Vite dev server langsung melayani suara asli Filipina `/api/tts`:

```bash
cd frontend
npm install
npm run dev
```
Buka **`http://localhost:5173`**.

### Opsi B — Full-Stack dengan Backend Hono + Supabase (Tanpa Ribet Cari Password DB!)
Backend mendukung **dua mode koneksi otomatis**:
1. **Mode Supabase REST (`SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY`) — Paling Mudah untuk Serverless Vercel!**
2. **Mode Drizzle Direct Postgres (`DATABASE_URL`)**

#### Langkah 3 Menit Setup Supabase via SQL Editor:
1. Buka **Supabase Dashboard** → menu **SQL Editor** → klik **New query**.
2. Buka file **[`backend/supabase/setup_and_seed.sql`](./backend/supabase/setup_and_seed.sql)**, *copy-paste* seluruh isinya ke SQL Editor, lalu klik **Run**.
   *(Otomatis membuat 5 tabel, index, policy RLS, dan mengisi penuh **12 Unit · 46 Lesson · 301 Soal**!)*
3. Buat file `backend/.env` (tidak akan ter-commit ke Git karena sudah diblokir `.gitignore`) lalu masukkan URL dan Publishable Key kamu:
   ```env
   SUPABASE_URL="https://xxxx.supabase.co"
   SUPABASE_PUBLISHABLE_KEY="sb_publishable_xxxx"
   CORS_ORIGINS="http://localhost:5173"
   APP_TZ="Asia/Jakarta"
   ```
   *(Catatan: nama variabel `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` juga langsung dikenali otomatis oleh backend!)*
4. Jalankan backend & hubungkan frontend:
   ```bash
   cd backend
   npm run dev
   ```
   Lalu buat `frontend/.env` berisi:
   ```env
   VITE_API_URL="http://localhost:3001"
   ```

---

## ☁️ Panduan Deploy Terpisah ke Vercel

1. **Deploy Backend (`backend/`):**
   - Buat proyek baru di Vercel dari repo GitHub ini → atur **Root Directory** ke `backend`.
   - Masukkan **Environment Variables** di Vercel Backend:
     - `SUPABASE_URL` = URL proyek Supabase kamu
     - `SUPABASE_PUBLISHABLE_KEY` = Publishable / Anon key Supabase kamu
     - `CORS_ORIGINS` = URL domain Vercel Frontend kamu (mis. `https://tagalindual.vercel.app`)
     - `APP_TZ` = `Asia/Jakarta`
   - Klik **Deploy**, lalu cek `https://<domain-backend-kamu>.vercel.app/api/health` (akan menampilkan `"dbMode": "supabase"`).
2. **Deploy Frontend (`frontend/`):**
   - Buat proyek kedua di Vercel → atur **Root Directory** ke `frontend`.
   - Masukkan **Environment Variable**:
     - `VITE_API_URL` = `https://<domain-backend-kamu>.vercel.app` (tanpa garis miring di akhir).
   - Klik **Deploy** — aplikasi langsung live dengan database Supabase + fallback pintar `localStorage`!
