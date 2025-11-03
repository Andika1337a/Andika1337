import AutomationScheduler from './scheduler.js';
import { validateConfig } from './config.js';
import { logger } from './utils/logger.js';

async function main() {
  try {
    console.log('===========================================');
    console.log('  YouTube Automation with Gemini Veo');
    console.log('===========================================\n');

    // Validate configuration
    try {
      validateConfig();
      logger.success('Configuration validated successfully');
    } catch (error) {
      logger.error('Configuration validation failed', { error: error.message });
      console.error('\nPlease check your .env file and ensure all required variables are set.');
      console.error('See .env.example for reference.\n');
      process.exit(1);
    }

    const scheduler = new AutomationScheduler();

    // Check command line arguments
    const args = process.argv.slice(2);

    if (args.includes('--now') || args.includes('-n')) {
      // Run immediately
      console.log('Running workflow immediately...\n');
      const result = await scheduler.runNow();

      if (result.success) {
        console.log('\n✓ Workflow completed successfully!');
        console.log(`Video URL: ${result.uploadResult.videoUrl}`);
        process.exit(0);
      } else {
        console.error('\n✗ Workflow failed!');
        console.error(`Error: ${result.error}`);
        process.exit(1);
      }
    } else if (args.includes('--help') || args.includes('-h')) {
      // Show help
      console.log('Usage: npm start [options]\n');
      console.log('Options:');
      console.log('  --now, -n     Run workflow immediately');
      console.log('  --help, -h    Show this help message');
      console.log('  (no options)  Start scheduler\n');
      console.log('Examples:');
      console.log('  npm start              # Start scheduler');
      console.log('  npm start -- --now     # Run immediately');
      console.log('  npm run generate       # Generate video only');
      console.log('  npm run upload <path>  # Upload video only\n');
      process.exit(0);
    } else {
      // Start scheduler
      console.log('Starting scheduler...\n');
      scheduler.start();
    }
  } catch (error) {
    logger.error('Fatal error', { error: error.message });
    console.error('\nFatal error:', error.message);
    process.exit(1);
  }
}

main();
