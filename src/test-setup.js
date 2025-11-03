import { config, validateConfig } from './config.js';
import { YouTubeUploader } from './services/youtube-uploader.js';
import { logger } from './utils/logger.js';

async function testSetup() {
  console.log('===========================================');
  console.log('  Testing YouTube Automation Setup');
  console.log('===========================================\n');

  // Test 1: Configuration
  console.log('Test 1: Configuration Validation');
  try {
    validateConfig();
    console.log('✓ Configuration is valid\n');
  } catch (error) {
    console.error('✗ Configuration validation failed');
    console.error(`  Error: ${error.message}\n`);
    console.log('Please check your .env file and ensure all required variables are set.');
    console.log('See .env.example for reference.\n');
    return;
  }

  // Test 2: Display configuration (masked)
  console.log('Test 2: Configuration Details');
  console.log(`  Gemini API Key: ${config.gemini.apiKey ? '✓ Set (***' + config.gemini.apiKey.slice(-4) + ')' : '✗ Not set'}`);
  console.log(`  YouTube Client ID: ${config.youtube.clientId ? '✓ Set' : '✗ Not set'}`);
  console.log(`  YouTube Client Secret: ${config.youtube.clientSecret ? '✓ Set' : '✗ Not set'}`);
  console.log(`  YouTube Refresh Token: ${config.youtube.refreshToken ? '✓ Set' : '✗ Not set'}`);
  console.log(`  Upload Schedule: ${config.schedule.uploadSchedule}`);
  console.log(`  Channel Niche: ${config.content.channelNiche}`);
  console.log(`  Video Duration: ${config.content.videoDuration} seconds\n`);

  // Test 3: YouTube API Connection
  console.log('Test 3: YouTube API Connection');
  try {
    const youtubeUploader = new YouTubeUploader();
    
    if (!config.youtube.refreshToken) {
      console.log('⚠ YouTube refresh token not set');
      console.log('  To get refresh token:');
      console.log('  1. Run: node src/auth-youtube.js');
      console.log('  2. Follow the authorization flow');
      console.log('  3. Add the refresh token to your .env file\n');
    } else {
      console.log('✓ YouTube API client initialized');
      
      try {
        const channelInfo = await youtubeUploader.getChannelInfo();
        console.log(`✓ Successfully connected to YouTube`);
        console.log(`  Channel: ${channelInfo.snippet.title}`);
        console.log(`  Subscribers: ${channelInfo.statistics.subscriberCount}\n`);
      } catch (error) {
        console.error('✗ Failed to connect to YouTube API');
        console.error(`  Error: ${error.message}`);
        console.log('  Please verify your YouTube credentials\n');
      }
    }
  } catch (error) {
    console.error('✗ Failed to initialize YouTube API');
    console.error(`  Error: ${error.message}\n`);
  }

  // Test 4: Directory Structure
  console.log('Test 4: Directory Structure');
  const fs = await import('fs');
  const path = await import('path');
  const { fileURLToPath } = await import('url');
  const { dirname } = await import('path');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);

  const videosDir = path.join(__dirname, '..', 'videos');
  const logsDir = path.join(__dirname, '..', 'logs');

  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
    console.log('✓ Created videos directory');
  } else {
    console.log('✓ Videos directory exists');
  }

  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
    console.log('✓ Created logs directory');
  } else {
    console.log('✓ Logs directory exists');
  }

  console.log('\n===========================================');
  console.log('  Setup Test Complete');
  console.log('===========================================\n');

  console.log('Next Steps:');
  console.log('1. If YouTube refresh token is not set, run: node src/auth-youtube.js');
  console.log('2. Test video generation: npm run generate');
  console.log('3. Start automation: npm start\n');
}

testSetup().catch((error) => {
  console.error('Test failed:', error);
  process.exit(1);
});
