import { YouTubeUploader } from './services/youtube-uploader.js';
import { validateConfig } from './config.js';
import { logger } from './utils/logger.js';
import path from 'path';

async function main() {
  try {
    // Validate configuration
    validateConfig();

    const youtubeUploader = new YouTubeUploader();

    // Get video path from command line argument
    const videoPath = process.argv[2];

    if (!videoPath) {
      console.error('Usage: npm run upload <video-path>');
      console.error('Example: npm run upload videos/video_1234567890.mp4');
      process.exit(1);
    }

    // Construct metadata path
    const metadataPath = videoPath.replace('.mp4', '_metadata.json');

    logger.info('Starting video upload...', { videoPath, metadataPath });

    // Upload video
    const result = await youtubeUploader.uploadCompleteVideo(videoPath, metadataPath);

    logger.success('Video upload completed!', {
      videoId: result.videoId,
      videoUrl: result.videoUrl,
    });

    console.log('\n=== Video Uploaded Successfully ===');
    console.log(`Video ID: ${result.videoId}`);
    console.log(`Video URL: ${result.videoUrl}`);
    console.log(`\nYou can view your video at: ${result.videoUrl}`);

  } catch (error) {
    logger.error('Failed to upload video', { error: error.message });
    console.error('\nError:', error.message);
    process.exit(1);
  }
}

main();
