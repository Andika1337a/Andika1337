import { GeminiVeoService } from './services/gemini-veo.js';
import { validateConfig } from './config.js';
import { logger } from './utils/logger.js';

async function main() {
  try {
    // Validate configuration
    validateConfig();

    logger.info('Starting video generation...');

    const geminiService = new GeminiVeoService();

    // Get niche from command line argument or use default
    const niche = process.argv[2] || null;

    if (niche) {
      logger.info(`Using custom niche: ${niche}`);
    }

    // Generate complete video
    const result = await geminiService.generateCompleteVideo(niche);

    logger.success('Video generation completed!', {
      videoPath: result.videoPath,
      metadataPath: result.metadataPath,
      title: result.metadata.title,
    });

    console.log('\n=== Video Generated Successfully ===');
    console.log(`Video Path: ${result.videoPath}`);
    console.log(`Metadata Path: ${result.metadataPath}`);
    console.log(`Title: ${result.metadata.title}`);
    console.log(`Description: ${result.metadata.description.substring(0, 100)}...`);
    console.log(`Tags: ${result.metadata.tags.join(', ')}`);

  } catch (error) {
    logger.error('Failed to generate video', { error: error.message });
    console.error('\nError:', error.message);
    process.exit(1);
  }
}

main();
