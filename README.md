# AMPREM — Dual Deploy Edition

## Dua cara deploy
1. **Vercel Edition**: deploy seluruh folder proyek ini ke Vercel. Frontend dan backend `/api/qsr` berjalan pada domain Vercel yang sama.
2. **ZIPCAT Edition**: upload hanya isi folder `AMPREM-ZIPCAT-FRONTEND` ke @zipCat_ai. Deploy folder proyek Vercel ini secara terpisah sebagai backend. Pada `config.js` frontend ZIPCAT, isi `API_BASE_URL` dengan URL backend Vercel.

## Konfigurasi QSR API (wajib di Vercel)
Tambahkan Environment Variable `QSR_API_KEY` di Project Settings → Environment Variables. Jangan pernah menaruh key di `app.js`, `config.js`, HTML, atau ZIP frontend. Redeploy setelah mengubah env.

Opsional: isi `ALLOWED_ORIGINS` dengan origin/domain frontend ZIPCAT yang tepat (contoh `https://nama-site.hosting.tld`). Jika kosong, CORS mengizinkan origin mana pun; ini memudahkan setup awal tetapi endpoint proxy tetap bisa dipanggil publik. CORS bukan sistem autentikasi.

## Supabase
Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` pada `config.js` di kedua versi frontend. Anon key memang boleh berada di browser jika RLS benar. Jangan pernah gunakan `service_role` key di frontend. Jalankan `supabase.sql` pada SQL Editor.

**Penting:** SQL starter sebelumnya menggunakan kebijakan demo yang mengizinkan akses publik. Itu belum layak untuk produksi: pengguna dapat mengubah identitas atau mengirim pesan sebagai username lain. Sebelum website dibuka umum, tambahkan autentikasi/validasi identitas server-side dan kebijakan RLS yang ketat. Mode tanpa Supabase hanya menyimpan username di perangkat yang sama dan tidak menjamin keunikan global.

## QSR endpoints yang diizinkan
`/alight/send`, `/alight/verify`, `/download/music-playlist`, `/download/spotify`, `/download/ytmp3`, `/download/ytmp4`, `/islam/jadwalsholat`, `/islam/kisahnabi`, `/islam/surah`, `/random/meme`, `/search/pinterest`, `/search/pinterestvid`, `/search/tiktok`, `/tools/qr`.

Frontend menyediakan formulir parameter dasar dan pilihan GET/POST. Halaman API Reference QSR tidak memuat detail method/parameter ketika diperiksa, sehingga method GET dan nama parameter pada formulir merupakan nilai awal yang perlu dicocokkan dengan dokumentasi/Playground QSR. Endpoint yang butuh parameter berbeda mungkin memerlukan penyesuaian. API key diteruskan backend sebagai query `apikey`.

## Fitur
- Onboarding nama + username (tanpa password)
- HOME / TOOLS / GB CHAT / PROFILE
- Penggantian palet warna dan edit profil
- Katalog endpoint QSR dari daftar yang diberikan
- Backend proxy dengan allowlist endpoint, tanpa mengirim API key ke browser

## Catatan keamanan dan batasan
- Menyembunyikan API key dari source frontend tidak mencegah penyalahgunaan proxy publik. Batasi `ALLOWED_ORIGINS` dan tambahkan autentikasi/rate limit sebelum penggunaan publik.
- CORS hanya membatasi browser, bukan request dari script/curl.
- Spotify/YouTube content use/download harus mematuhi hak cipta, ketentuan platform, dan izin pemilik konten.
- Banner video, pemutar musik, dan fitur lain yang masih placeholder dari starter belum diubah menjadi layanan media.
