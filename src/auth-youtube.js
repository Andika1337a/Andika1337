import { YouTubeUploader } from './services/youtube-uploader.js';
import { config } from './config.js';
import readline from 'readline';

async function authenticateYouTube() {
  console.log('===========================================');
  console.log('  YouTube Authentication Setup');
  console.log('===========================================\n');

  if (!config.youtube.clientId || !config.youtube.clientSecret) {
    console.error('Error: YouTube Client ID and Client Secret are required.');
    console.error('Please set YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET in your .env file.\n');
    console.log('To get these credentials:');
    console.log('1. Go to https://console.cloud.google.com/');
    console.log('2. Create a new project or select existing one');
    console.log('3. Enable YouTube Data API v3');
    console.log('4. Create OAuth 2.0 credentials');
    console.log('5. Add authorized redirect URI: http://localhost:3000/oauth2callback');
    console.log('6. Copy Client ID and Client Secret to .env file\n');
    process.exit(1);
  }

  const youtubeUploader = new YouTubeUploader();
  const authUrl = youtubeUploader.getAuthUrl();

  console.log('Step 1: Authorize this app');
  console.log('Visit this URL in your browser:\n');
  console.log(authUrl);
  console.log('\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.question('Step 2: Enter the authorization code from the redirect URL: ', async (code) => {
    try {
      const refreshToken = await youtubeUploader.getRefreshToken(code);

      console.log('\n✓ Authentication successful!\n');
      console.log('Add this refresh token to your .env file:');
      console.log(`YOUTUBE_REFRESH_TOKEN=${refreshToken}\n`);

      rl.close();
      process.exit(0);
    } catch (error) {
      console.error('\n✗ Authentication failed');
      console.error(`Error: ${error.message}\n`);
      rl.close();
      process.exit(1);
    }
  });
}

authenticateYouTube();
