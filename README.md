# Faktanya - Misteri Spons Cuci Piring di Kulkas

Hasil: video MP4 1080x1920, 30 fps, +-81 detik, dengan voiceover dan efek suara.

## Render di GitHub
1. Buat repository baru di github.com.
2. Ekstrak ZIP ini, lalu upload SEMUA isinya ke repository, termasuk folder `.github`.
   Folder `.github` tersembunyi. Di Windows: View > Show > Hidden items. Di Mac: Cmd+Shift+titik.
   Kalau folder itu tidak ikut ter-upload: klik Add file > Create new file, ketik nama
   `.github/workflows/render.yml`, lalu tempel isi file render.yml.
3. Buka tab Actions > Render video (jalan otomatis setelah upload, atau klik Run workflow).
4. Tunggu sampai centang hijau, buka hasil run, lalu unduh `video-faktanya` di bagian Artifacts.

## Pratinjau di browser (opsional)
Aktifkan GitHub Pages (Settings > Pages > branch main), buka link-nya, tekan "Mulai".

## Render di komputer sendiri (opsional)
Butuh Node.js dan ffmpeg: `npm install && npx playwright install chromium && npm run render`
