# YouTube Automation dengan Gemini Veo

Sistem otomasi YouTube yang menggunakan AI Gemini Veo untuk generate video dan auto upload setiap hari ke YouTube.

## 🚀 Fitur

- ✅ Generate video AI menggunakan Gemini Veo
- ✅ Generate judul, deskripsi, dan tags otomatis dengan AI
- ✅ Auto upload ke YouTube setiap hari
- ✅ Scheduler yang dapat dikonfigurasi
- ✅ Logging lengkap untuk monitoring
- ✅ Support multiple niche/tema konten

## 📋 Prerequisites

- Node.js 18+ 
- NPM atau Yarn
- Akun Google Cloud Platform dengan YouTube Data API v3 enabled
- Gemini API Key

## 🔧 Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Konfigurasi Environment Variables

Copy file `.env.example` ke `.env`:

```bash
cp .env.example .env
```

Edit file `.env` dan isi dengan credentials Anda:

```env
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# YouTube API Configuration
YOUTUBE_CLIENT_ID=your_youtube_client_id
YOUTUBE_CLIENT_SECRET=your_youtube_client_secret
YOUTUBE_REDIRECT_URI=http://localhost:3000/oauth2callback
YOUTUBE_REFRESH_TOKEN=your_refresh_token_here

# Video Configuration
VIDEO_CATEGORY_ID=22
VIDEO_PRIVACY_STATUS=public
VIDEO_LANGUAGE=id

# Schedule Configuration (Cron format)
UPLOAD_SCHEDULE=0 10 * * *

# Content Configuration
CHANNEL_NICHE=teknologi
VIDEO_DURATION=30
```

### 3. Dapatkan Gemini API Key

1. Kunjungi [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Buat API key baru
3. Copy dan paste ke `.env` file

### 4. Setup YouTube API

#### A. Buat Project di Google Cloud Console

1. Kunjungi [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih project yang sudah ada
3. Enable **YouTube Data API v3**:
   - Pergi ke "APIs & Services" > "Library"
   - Cari "YouTube Data API v3"
   - Klik "Enable"

#### B. Buat OAuth 2.0 Credentials

1. Pergi ke "APIs & Services" > "Credentials"
2. Klik "Create Credentials" > "OAuth client ID"
3. Pilih "Web application"
4. Tambahkan Authorized redirect URI: `http://localhost:3000/oauth2callback`
5. Copy **Client ID** dan **Client Secret** ke `.env` file

#### C. Dapatkan Refresh Token

Jalankan script autentikasi:

```bash
node src/auth-youtube.js
```

Script akan:
1. Menampilkan URL autentikasi
2. Buka URL tersebut di browser
3. Login dengan akun YouTube Anda
4. Authorize aplikasi
5. Copy authorization code dari redirect URL
6. Paste code ke terminal
7. Script akan menampilkan refresh token
8. Copy refresh token ke `.env` file

### 5. Test Setup

Verifikasi semua konfigurasi sudah benar:

```bash
npm test
```

Script ini akan mengecek:
- ✅ Validasi konfigurasi
- ✅ Koneksi ke YouTube API
- ✅ Struktur direktori
- ✅ Credentials

## 📖 Cara Penggunaan

### Generate Video Saja

Generate video tanpa upload:

```bash
npm run generate
```

Generate video dengan niche tertentu:

```bash
npm run generate "tutorial programming"
```

### Upload Video Saja

Upload video yang sudah ada:

```bash
npm run upload videos/video_1234567890.mp4
```

### Jalankan Workflow Lengkap Sekali

Generate dan upload video sekali:

```bash
npm start -- --now
```

atau

```bash
node src/scheduler.js --now
```

### Jalankan Scheduler Otomatis

Jalankan scheduler untuk automation harian:

```bash
npm start
```

Scheduler akan:
- Berjalan sesuai jadwal di `UPLOAD_SCHEDULE` (default: setiap hari jam 10:00)
- Generate video baru dengan Gemini Veo
- Upload otomatis ke YouTube
- Log semua aktivitas

Untuk stop scheduler, tekan `Ctrl+C`.

## ⚙️ Konfigurasi

### Schedule Format (Cron)

Format: `minute hour day month weekday`

Contoh:
- `0 10 * * *` - Setiap hari jam 10:00
- `0 14 * * *` - Setiap hari jam 14:00
- `0 9,18 * * *` - Setiap hari jam 09:00 dan 18:00
- `0 10 * * 1-5` - Setiap hari kerja (Senin-Jumat) jam 10:00

### Video Privacy Status

- `public` - Video langsung public
- `private` - Video private
- `unlisted` - Video unlisted (hanya bisa diakses dengan link)

### Video Category ID

Beberapa category ID YouTube:
- `1` - Film & Animation
- `2` - Autos & Vehicles
- `10` - Music
- `15` - Pets & Animals
- `17` - Sports
- `19` - Travel & Events
- `20` - Gaming
- `22` - People & Blogs
- `23` - Comedy
- `24` - Entertainment
- `25` - News & Politics
- `26` - Howto & Style
- `27` - Education
- `28` - Science & Technology

## 📁 Struktur Project

```
youtube-automation-gemini-veo/
├── src/
│   ├── services/
│   │   ├── gemini-veo.js       # Service untuk Gemini Veo API
│   │   └── youtube-uploader.js # Service untuk YouTube upload
│   ├── utils/
│   │   └── logger.js           # Logging utility
│   ├── config.js               # Konfigurasi aplikasi
│   ├── scheduler.js            # Scheduler automation
│   ├── index.js                # Main entry point
│   ├── generate-video.js       # Script generate video
│   ├── upload-video.js         # Script upload video
│   ├── auth-youtube.js         # Script autentikasi YouTube
│   └── test-setup.js           # Script test setup
├── videos/                     # Folder untuk video yang di-generate
├── logs/                       # Folder untuk log files
├── .env                        # Environment variables (jangan commit!)
├── .env.example                # Template environment variables
├── package.json
└── README.md
```

## 🔍 Monitoring & Logs

Semua aktivitas dicatat di folder `logs/`:
- Format: `YYYY-MM-DD.log`
- Setiap hari akan membuat file log baru
- Log berisi: timestamp, level, message, dan data

Contoh log:

```json
{"timestamp":"2025-11-03T10:00:00.000Z","level":"info","message":"Starting Daily YouTube Automation Workflow"}
{"timestamp":"2025-11-03T10:00:05.000Z","level":"success","message":"Video generated successfully","data":{"videoPath":"videos/video_1234567890.mp4"}}
{"timestamp":"2025-11-03T10:01:30.000Z","level":"success","message":"Video uploaded successfully","data":{"videoUrl":"https://www.youtube.com/watch?v=xxxxx"}}
```

## 🚨 Troubleshooting

### Error: "GEMINI_API_KEY is required"

Pastikan Anda sudah set `GEMINI_API_KEY` di file `.env`.

### Error: "Invalid refresh token"

1. Hapus `YOUTUBE_REFRESH_TOKEN` dari `.env`
2. Jalankan ulang `node src/auth-youtube.js`
3. Dapatkan refresh token baru

### Error: "The request cannot be completed because you have exceeded your quota"

YouTube API memiliki quota limit. Cek quota Anda di [Google Cloud Console](https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas).

### Video tidak ter-generate

Gemini Veo API masih dalam development. Saat ini script akan membuat placeholder file. Update script `src/services/gemini-veo.js` ketika API sudah tersedia.

## 📝 Catatan Penting

### Gemini Veo API

⚠️ **PENTING**: Gemini Veo API masih dalam tahap development dan belum tersedia untuk public. 

Saat ini, script menggunakan placeholder untuk video generation. Ketika Gemini Veo API sudah tersedia:

1. Update endpoint di `src/services/gemini-veo.js`
2. Sesuaikan request/response format dengan dokumentasi resmi
3. Implementasi proper video download

Untuk sementara, Anda bisa:
- Gunakan video yang sudah ada
- Integrate dengan video generation API lain
- Manual upload video

### YouTube API Quota

YouTube API memiliki quota limit:
- Default: 10,000 units per hari
- Upload video: ~1,600 units
- Anda bisa upload ~6 video per hari dengan quota default

Untuk meningkatkan quota, submit request di Google Cloud Console.

## 🔐 Security

- **JANGAN** commit file `.env` ke git
- **JANGAN** share API keys atau credentials
- Gunakan `.gitignore` untuk exclude sensitive files
- Rotate API keys secara berkala

## 📄 License

MIT License - Silakan gunakan untuk project pribadi atau komersial.

## 🤝 Contributing

Contributions are welcome! Silakan buat issue atau pull request.

## 📧 Support

Jika ada pertanyaan atau masalah, silakan buat issue di repository ini.

---

**Happy Automating! 🎥🤖**
