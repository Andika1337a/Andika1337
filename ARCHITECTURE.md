# Arsitektur Sistem YouTube Automation

## 📐 Overview

Sistem ini terdiri dari beberapa komponen utama yang bekerja sama untuk mengotomasi proses pembuatan dan upload video YouTube menggunakan AI.

```
┌─────────────────────────────────────────────────────────────┐
│                    YouTube Automation System                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │   Scheduler      │
                    │  (node-cron)     │
                    └──────────────────┘
                              │
                              ▼
                    ┌──────────────────┐
                    │  Main Workflow   │
                    └──────────────────┘
                              │
                ┌─────────────┴─────────────┐
                ▼                           ▼
    ┌──────────────────────┐    ┌──────────────────────┐
    │  Gemini Veo Service  │    │  YouTube Uploader    │
    │  - Generate Prompt   │    │  - OAuth2 Auth       │
    │  - Generate Metadata │    │  - Upload Video      │
    │  - Generate Video    │    │  - Manage Channel    │
    └──────────────────────┘    └──────────────────────┘
                │                           │
                ▼                           ▼
    ┌──────────────────────┐    ┌──────────────────────┐
    │   Gemini API         │    │   YouTube API        │
    │   (Google AI)        │    │   (Data API v3)      │
    └──────────────────────┘    └──────────────────────┘
```

## 🏗️ Komponen Sistem

### 1. Scheduler (`src/scheduler.js`)

**Fungsi:**
- Menjalankan workflow automation sesuai jadwal
- Menggunakan cron expression untuk scheduling
- Handle error dan retry logic

**Flow:**
```
Start Scheduler
    ↓
Validate Config
    ↓
Setup Cron Job
    ↓
Wait for Schedule
    ↓
Execute Workflow
    ↓
Log Results
    ↓
Repeat
```

### 2. Gemini Veo Service (`src/services/gemini-veo.js`)

**Fungsi:**
- Generate video prompt berdasarkan niche
- Generate metadata (title, description, tags)
- Generate video menggunakan Gemini Veo API
- Save video dan metadata

**Methods:**
- `generateVideoPrompt(niche)` - Generate prompt untuk video
- `generateVideoMetadata(prompt)` - Generate title, description, tags
- `generateVideo(prompt)` - Generate video dari prompt
- `generateCompleteVideo(niche)` - Complete workflow

**Flow:**
```
Input: Niche/Topic
    ↓
Generate Prompt (Gemini Pro)
    ↓
Generate Metadata (Gemini Pro)
    ↓
Generate Video (Gemini Veo)
    ↓
Save Video + Metadata
    ↓
Output: Video Path + Metadata
```

### 3. YouTube Uploader (`src/services/youtube-uploader.js`)

**Fungsi:**
- Autentikasi dengan YouTube API
- Upload video ke YouTube
- Manage video metadata
- Update thumbnail (optional)

**Methods:**
- `initializeAuth()` - Setup OAuth2 client
- `getAuthUrl()` - Get authorization URL
- `getRefreshToken(code)` - Exchange code for token
- `uploadVideo(path, metadata)` - Upload video
- `updateThumbnail(videoId, path)` - Update thumbnail
- `getChannelInfo()` - Get channel information

**Flow:**
```
Input: Video Path + Metadata
    ↓
Validate File
    ↓
Prepare Metadata
    ↓
Upload to YouTube
    ↓
Get Video ID
    ↓
Output: Video URL
```

### 4. Configuration (`src/config.js`)

**Fungsi:**
- Load environment variables
- Validate configuration
- Provide config object

**Config Structure:**
```javascript
{
  gemini: {
    apiKey: string
  },
  youtube: {
    clientId: string,
    clientSecret: string,
    redirectUri: string,
    refreshToken: string
  },
  video: {
    categoryId: string,
    privacyStatus: string,
    language: string
  },
  schedule: {
    uploadSchedule: string (cron)
  },
  content: {
    channelNiche: string,
    videoDuration: number
  }
}
```

### 5. Logger (`src/utils/logger.js`)

**Fungsi:**
- Log semua aktivitas sistem
- Save logs ke file
- Console output

**Log Levels:**
- `info` - Informasi umum
- `success` - Operasi berhasil
- `warn` - Warning
- `error` - Error

## 🔄 Workflow Lengkap

### Daily Automation Workflow

```
1. Scheduler Trigger (Cron)
   ↓
2. Validate Configuration
   ↓
3. Generate Video Prompt
   │  - Input: Channel niche
   │  - AI: Gemini Pro
   │  - Output: Video prompt
   ↓
4. Generate Video Metadata
   │  - Input: Video prompt
   │  - AI: Gemini Pro
   │  - Output: Title, description, tags
   ↓
5. Generate Video
   │  - Input: Video prompt
   │  - AI: Gemini Veo
   │  - Output: Video file (.mp4)
   ↓
6. Save Video + Metadata
   │  - Video: videos/video_[timestamp].mp4
   │  - Metadata: videos/video_[timestamp]_metadata.json
   ↓
7. Upload to YouTube
   │  - Authenticate with OAuth2
   │  - Upload video file
   │  - Set metadata
   │  - Set privacy status
   ↓
8. Get Video URL
   │  - Video ID
   │  - Public URL
   ↓
9. Save Upload Result
   │  - Upload result: videos/video_[timestamp]_upload_result.json
   ↓
10. Log Success
    ↓
11. Wait for Next Schedule
```

## 🔐 Authentication Flow

### YouTube OAuth2 Flow

```
1. User runs auth-youtube.js
   ↓
2. Generate Authorization URL
   ↓
3. User opens URL in browser
   ↓
4. User logs in with Google
   ↓
5. User authorizes app
   ↓
6. Google redirects with code
   ↓
7. Exchange code for tokens
   │  - Access token (expires)
   │  - Refresh token (permanent)
   ↓
8. Save refresh token to .env
   ↓
9. Use refresh token for API calls
   │  - Auto-refresh access token
   │  - No need to re-authorize
```

## 📊 Data Flow

### Video Generation Data Flow

```
Input (User/Config)
    ↓
┌─────────────────┐
│ Channel Niche   │
│ Video Duration  │
│ Language        │
└─────────────────┘
    ↓
┌─────────────────┐
│ Gemini Pro API  │
│ Generate Prompt │
└─────────────────┘
    ↓
┌─────────────────┐
│ Video Prompt    │
│ (Text)          │
└─────────────────┘
    ↓
┌─────────────────┐
│ Gemini Pro API  │
│ Gen Metadata    │
└─────────────────┘
    ↓
┌─────────────────┐
│ Metadata JSON   │
│ - Title         │
│ - Description   │
│ - Tags          │
└─────────────────┘
    ↓
┌─────────────────┐
│ Gemini Veo API  │
│ Generate Video  │
└─────────────────┘
    ↓
┌─────────────────┐
│ Video File      │
│ (.mp4)          │
└─────────────────┘
```

### Upload Data Flow

```
┌─────────────────┐
│ Video File      │
│ Metadata JSON   │
└─────────────────┘
    ↓
┌─────────────────┐
│ Read Files      │
└─────────────────┘
    ↓
┌─────────────────┐
│ Prepare Request │
│ - Video stream  │
│ - Metadata      │
│ - Auth token    │
└─────────────────┘
    ↓
┌─────────────────┐
│ YouTube API     │
│ videos.insert   │
└─────────────────┘
    ↓
┌─────────────────┐
│ Response        │
│ - Video ID      │
│ - Video URL     │
│ - Status        │
└─────────────────┘
    ↓
┌─────────────────┐
│ Save Result     │
│ (JSON)          │
└─────────────────┘
```

## 🗂️ File Structure

```
youtube-automation-gemini-veo/
│
├── src/
│   ├── services/
│   │   ├── gemini-veo.js          # Gemini Veo integration
│   │   └── youtube-uploader.js    # YouTube API integration
│   │
│   ├── utils/
│   │   └── logger.js              # Logging utility
│   │
│   ├── config.js                  # Configuration management
│   ├── scheduler.js               # Cron scheduler
│   ├── index.js                   # Main entry point
│   ├── generate-video.js          # CLI: Generate video
│   ├── upload-video.js            # CLI: Upload video
│   ├── auth-youtube.js            # CLI: YouTube auth
│   └── test-setup.js              # CLI: Test setup
│
├── videos/                        # Generated videos
│   ├── video_[timestamp].mp4
│   ├── video_[timestamp]_metadata.json
│   └── video_[timestamp]_upload_result.json
│
├── logs/                          # Application logs
│   └── YYYY-MM-DD.log
│
├── .env                           # Environment variables
├── .env.example                   # Template
├── .gitignore                     # Git ignore
├── package.json                   # Dependencies
├── README.md                      # Documentation
├── SETUP_GUIDE.md                 # Setup guide
└── ARCHITECTURE.md                # This file
```

## 🔧 Configuration Management

### Environment Variables

```
.env file
    ↓
dotenv.config()
    ↓
config.js
    ↓
validateConfig()
    ↓
Export config object
    ↓
Used by all modules
```

### Config Validation

```javascript
validateConfig() {
  Check required fields:
  - GEMINI_API_KEY
  - YOUTUBE_CLIENT_ID
  - YOUTUBE_CLIENT_SECRET
  - YOUTUBE_REFRESH_TOKEN
  
  If missing → throw Error
  If valid → return true
}
```

## 📝 Logging System

### Log Structure

```javascript
{
  timestamp: "2025-11-03T10:00:00.000Z",
  level: "info|success|warn|error",
  message: "Description",
  data: { /* optional data */ }
}
```

### Log Files

- Location: `logs/YYYY-MM-DD.log`
- Format: JSON (one per line)
- Rotation: Daily (automatic)
- Retention: Manual cleanup

## 🚀 Deployment Options

### Option 1: Local Server

```bash
# Run scheduler continuously
npm start

# Keep running with PM2
pm2 start src/index.js --name youtube-automation
pm2 save
pm2 startup
```

### Option 2: Cloud Server (VPS)

```bash
# Setup on Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm
git clone <repo>
cd youtube-automation-gemini-veo
npm install
cp .env.example .env
# Edit .env with credentials
npm start
```

### Option 3: Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["npm", "start"]
```

### Option 4: Serverless (Cron Job)

Use cloud cron services:
- AWS Lambda + EventBridge
- Google Cloud Functions + Cloud Scheduler
- Vercel Cron Jobs

## 🔍 Monitoring & Maintenance

### Health Checks

1. Check logs daily
2. Monitor YouTube quota usage
3. Verify video uploads
4. Check API rate limits

### Maintenance Tasks

1. Rotate API keys (monthly)
2. Clean old video files (weekly)
3. Archive old logs (monthly)
4. Update dependencies (monthly)

## 🛡️ Security Considerations

1. **API Keys**: Never commit to git
2. **Refresh Token**: Store securely
3. **File Permissions**: Restrict access
4. **Logs**: Don't log sensitive data
5. **Rate Limiting**: Respect API quotas

## 📈 Scalability

### Current Limitations

- 1 video per day (configurable)
- YouTube quota: ~6 videos/day
- Single channel support

### Future Enhancements

- Multi-channel support
- Video queue system
- Distributed processing
- Advanced analytics
- Thumbnail generation
- Video editing features

---

**Version**: 1.0.0  
**Last Updated**: November 3, 2025
