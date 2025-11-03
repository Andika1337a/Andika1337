# Panduan Setup Lengkap YouTube Automation

## 📋 Checklist Setup

- [ ] Install Node.js 18+
- [ ] Clone/download project
- [ ] Install dependencies
- [ ] Dapatkan Gemini API Key
- [ ] Setup Google Cloud Project
- [ ] Enable YouTube Data API v3
- [ ] Buat OAuth 2.0 Credentials
- [ ] Dapatkan YouTube Refresh Token
- [ ] Konfigurasi .env file
- [ ] Test setup
- [ ] Jalankan automation

## 🎯 Step-by-Step Guide

### Step 1: Install Node.js

Download dan install Node.js dari [nodejs.org](https://nodejs.org/)

Verifikasi instalasi:
```bash
node --version  # Harus 18 atau lebih tinggi
npm --version
```

### Step 2: Setup Project

```bash
# Clone atau download project
cd youtube-automation-gemini-veo

# Install dependencies
npm install
```

### Step 3: Dapatkan Gemini API Key

1. Buka [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Login dengan akun Google
3. Klik "Create API Key"
4. Copy API key yang di-generate
5. Simpan untuk digunakan di .env file

### Step 4: Setup Google Cloud Project

#### 4.1 Buat Project Baru

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Klik dropdown project di header
3. Klik "New Project"
4. Beri nama project (contoh: "YouTube Automation")
5. Klik "Create"

#### 4.2 Enable YouTube Data API v3

1. Di Google Cloud Console, pergi ke menu "APIs & Services" > "Library"
2. Cari "YouTube Data API v3"
3. Klik pada hasil pencarian
4. Klik tombol "Enable"
5. Tunggu hingga API enabled

#### 4.3 Buat OAuth 2.0 Credentials

1. Pergi ke "APIs & Services" > "Credentials"
2. Klik "Create Credentials" > "OAuth client ID"
3. Jika diminta, configure OAuth consent screen:
   - User Type: External
   - App name: YouTube Automation
   - User support email: email Anda
   - Developer contact: email Anda
   - Klik "Save and Continue"
   - Scopes: Skip (klik "Save and Continue")
   - Test users: Tambahkan email YouTube Anda
   - Klik "Save and Continue"
4. Kembali ke "Create OAuth client ID"
5. Application type: "Web application"
6. Name: "YouTube Automation Client"
7. Authorized redirect URIs: Tambahkan `http://localhost:3000/oauth2callback`
8. Klik "Create"
9. Copy **Client ID** dan **Client Secret**

### Step 5: Konfigurasi Environment Variables

1. Copy file template:
```bash
cp .env.example .env
```

2. Edit file `.env`:
```bash
nano .env  # atau gunakan text editor favorit Anda
```

3. Isi dengan credentials:
```env
# Gemini API Key dari Step 3
GEMINI_API_KEY=AIzaSy...

# YouTube credentials dari Step 4
YOUTUBE_CLIENT_ID=123456789-abc...apps.googleusercontent.com
YOUTUBE_CLIENT_SECRET=GOCSPX-abc...
YOUTUBE_REDIRECT_URI=http://localhost:3000/oauth2callback

# Refresh token (akan diisi di Step 6)
YOUTUBE_REFRESH_TOKEN=

# Konfigurasi video
VIDEO_CATEGORY_ID=22
VIDEO_PRIVACY_STATUS=public
VIDEO_LANGUAGE=id

# Schedule (setiap hari jam 10:00)
UPLOAD_SCHEDULE=0 10 * * *

# Konten
CHANNEL_NICHE=teknologi
VIDEO_DURATION=30
```

4. Save file

### Step 6: Dapatkan YouTube Refresh Token

1. Jalankan script autentikasi:
```bash
node src/auth-youtube.js
```

2. Script akan menampilkan URL seperti:
```
Visit this URL in your browser:
https://accounts.google.com/o/oauth2/v2/auth?...
```

3. Copy URL dan buka di browser

4. Login dengan akun YouTube Anda

5. Klik "Allow" untuk authorize aplikasi

6. Anda akan di-redirect ke URL seperti:
```
http://localhost:3000/oauth2callback?code=4/0AY0e-g7...
```

7. Copy bagian `code=...` (authorization code)

8. Paste di terminal ketika diminta:
```
Enter the authorization code from the redirect URL: 4/0AY0e-g7...
```

9. Script akan menampilkan refresh token:
```
Add this refresh token to your .env file:
YOUTUBE_REFRESH_TOKEN=1//0gHZ...
```

10. Copy refresh token dan tambahkan ke file `.env`

### Step 7: Test Setup

Jalankan test untuk verifikasi semua konfigurasi:

```bash
npm test
```

Output yang diharapkan:
```
Test 1: Configuration Validation
✓ Configuration is valid

Test 2: Configuration Details
  Gemini API Key: ✓ Set (***xyz)
  YouTube Client ID: ✓ Set
  YouTube Client Secret: ✓ Set
  YouTube Refresh Token: ✓ Set
  Upload Schedule: 0 10 * * *
  Channel Niche: teknologi
  Video Duration: 30 seconds

Test 3: YouTube API Connection
✓ YouTube API client initialized
✓ Successfully connected to YouTube
  Channel: Your Channel Name
  Subscribers: 1234

Test 4: Directory Structure
✓ Videos directory exists
✓ Logs directory exists
```

### Step 8: Test Generate Video

Test generate video (tanpa upload):

```bash
npm run generate
```

Ini akan:
1. Generate prompt video dengan AI
2. Generate metadata (title, description, tags)
3. Create video file (placeholder untuk saat ini)
4. Save metadata ke JSON file

### Step 9: Test Upload Video

Test upload video yang sudah di-generate:

```bash
npm run upload videos/video_[timestamp].mp4
```

Ini akan:
1. Read video file dan metadata
2. Upload ke YouTube
3. Menampilkan video URL

### Step 10: Jalankan Automation

#### Opsi A: Run Sekali

Generate dan upload video sekali:

```bash
npm start -- --now
```

#### Opsi B: Jalankan Scheduler

Jalankan scheduler untuk automation harian:

```bash
npm start
```

Scheduler akan berjalan terus dan execute workflow sesuai jadwal.

Untuk stop, tekan `Ctrl+C`.

## 🔧 Konfigurasi Lanjutan

### Ubah Jadwal Upload

Edit `UPLOAD_SCHEDULE` di `.env`:

```env
# Setiap hari jam 14:00
UPLOAD_SCHEDULE=0 14 * * *

# Setiap hari jam 09:00 dan 18:00
UPLOAD_SCHEDULE=0 9,18 * * *

# Setiap hari kerja (Senin-Jumat) jam 10:00
UPLOAD_SCHEDULE=0 10 * * 1-5

# Setiap 6 jam
UPLOAD_SCHEDULE=0 */6 * * *
```

### Ubah Niche/Tema Konten

Edit `CHANNEL_NICHE` di `.env`:

```env
CHANNEL_NICHE=tutorial programming
# atau
CHANNEL_NICHE=tips kesehatan
# atau
CHANNEL_NICHE=motivasi bisnis
```

### Ubah Privacy Status

Edit `VIDEO_PRIVACY_STATUS` di `.env`:

```env
# Public (langsung bisa dilihat semua orang)
VIDEO_PRIVACY_STATUS=public

# Unlisted (hanya bisa diakses dengan link)
VIDEO_PRIVACY_STATUS=unlisted

# Private (hanya Anda yang bisa lihat)
VIDEO_PRIVACY_STATUS=private
```

## 🚨 Troubleshooting

### Error: "Cannot find module"

```bash
# Hapus node_modules dan install ulang
rm -rf node_modules package-lock.json
npm install
```

### Error: "Invalid client"

- Pastikan Client ID dan Client Secret benar
- Pastikan redirect URI di Google Cloud Console sama dengan di .env
- Coba buat OAuth credentials baru

### Error: "Invalid refresh token"

```bash
# Dapatkan refresh token baru
node src/auth-youtube.js
# Update .env dengan refresh token baru
```

### Error: "Quota exceeded"

- YouTube API memiliki quota limit (10,000 units/hari)
- Upload video menggunakan ~1,600 units
- Tunggu hingga quota reset (midnight Pacific Time)
- Atau request quota increase di Google Cloud Console

### Video tidak ter-upload

1. Cek logs di folder `logs/`
2. Verifikasi file video exists
3. Cek YouTube API quota
4. Pastikan refresh token masih valid

## 📞 Butuh Bantuan?

Jika masih ada masalah:

1. Cek logs di folder `logs/`
2. Jalankan `npm test` untuk diagnosa
3. Buat issue di repository dengan:
   - Error message lengkap
   - Output dari `npm test`
   - Langkah yang sudah dilakukan

## ✅ Checklist Sebelum Production

- [ ] Semua test passed
- [ ] Video berhasil di-generate
- [ ] Video berhasil di-upload
- [ ] Scheduler berjalan dengan baik
- [ ] Logs tercatat dengan benar
- [ ] Backup .env file (jangan commit ke git!)
- [ ] Monitor quota YouTube API
- [ ] Setup monitoring/alerting (optional)

---

Selamat! Setup Anda sudah lengkap. 🎉
