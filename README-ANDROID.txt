PROFESSIONAL CV TOLLS v2.2 — VERSI MUDAH UNGGAH DARI HP

FILE PROJECT (semua di folder utama repository):
- index.html
- server.js
- package.json
- .env.example (opsional, tidak berisi rahasia)

CARA DEPLOY DARI HP ANDROID
1. Ekstrak ZIP ini.
2. Di browser Chrome, buka GitHub dan buat repository baru dengan akses Private.
3. Buka repository > Add file > Upload files. Pilih index.html, server.js, package.json (dan .env.example bila perlu) satu per satu atau sekaligus.
4. Commit/upload file.
5. Di Render, buat New > Web Service, hubungkan repository GitHub tersebut.
6. Runtime: Node. Build command: npm install. Start command: npm start.
7. Di Environment Variables, tambah GEMINI_API_KEY dengan API key Gemini yang dibuat pemilik akun/orang tua melalui Google AI Studio. Jangan menaruh key ke GitHub, index.html, atau chat.
8. Deploy. Setelah berhasil, buka URL onrender.com dan tes buat CV serta fitur AI.

AI / BIAYA / PRIVASI
- Tombol AI belum aktif sampai GEMINI_API_KEY dipasang pada server.
- Backend membatasi bantuan AI 10 kali per IP per 15 menit. Tetap pantau penggunaan/kuota.
- Gemini API memiliki free tier terbatas untuk model/akun tertentu dan tier berbayar; ketentuan bisa berubah. Tinjau harga dan privasi terlebih dahulu bersama orang tua/wali.
- Saat fitur AI dipakai, teks kolom tugas kerja/keahlian dan posisi dikirim ke Gemini. Jangan memasukkan data sensitif. Data lainnya dan foto tetap di browser.
- Jangan mengunggah file .env atau API key ke repository.
- Hosting gratis bisa memiliki batas penggunaan atau waktu tidur; cek ketentuan plan sebelum memilih.

IKLAN
Slot iklan masih placeholder. Setelah website memiliki konten berguna, kebijakan privasi, dan memenuhi persyaratan, orang tua/wali dapat mengurus AdSense dengan akun Google mereka sendiri. Jika disetujui, pembayaran masuk ke orang tua/wali.
