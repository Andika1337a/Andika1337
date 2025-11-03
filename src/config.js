import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

export const config = {
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },
  youtube: {
    clientId: process.env.YOUTUBE_CLIENT_ID,
    clientSecret: process.env.YOUTUBE_CLIENT_SECRET,
    redirectUri: process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/oauth2callback',
    refreshToken: process.env.YOUTUBE_REFRESH_TOKEN,
  },
  video: {
    categoryId: process.env.VIDEO_CATEGORY_ID || '22',
    privacyStatus: process.env.VIDEO_PRIVACY_STATUS || 'public',
    language: process.env.VIDEO_LANGUAGE || 'id',
  },
  schedule: {
    uploadSchedule: process.env.UPLOAD_SCHEDULE || '0 10 * * *',
  },
  content: {
    channelNiche: process.env.CHANNEL_NICHE || 'teknologi',
    videoDuration: parseInt(process.env.VIDEO_DURATION) || 30,
  },
};

export function validateConfig() {
  const errors = [];

  if (!config.gemini.apiKey) {
    errors.push('GEMINI_API_KEY is required');
  }

  if (!config.youtube.clientId) {
    errors.push('YOUTUBE_CLIENT_ID is required');
  }

  if (!config.youtube.clientSecret) {
    errors.push('YOUTUBE_CLIENT_SECRET is required');
  }

  if (!config.youtube.refreshToken) {
    errors.push('YOUTUBE_REFRESH_TOKEN is required');
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`);
  }

  return true;
}
