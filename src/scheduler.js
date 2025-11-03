import cron from 'node-cron';
import { config, validateConfig } from './config.js';
import { GeminiVeoService } from './services/gemini-veo.js';
import { YouTubeUploader } from './services/youtube-uploader.js';
import { logger } from './utils/logger.js';

class AutomationScheduler {
  constructor() {
    this.geminiService = new GeminiVeoService();
    this.youtubeUploader = new YouTubeUploader();
    this.isRunning = false;
  }

  /**
   * Execute daily automation workflow
   */
  async executeDailyWorkflow() {
    if (this.isRunning) {
      logger.warn('Workflow already running, skipping this execution');
      return;
    }

    this.isRunning = true;

    try {
      logger.info('=== Starting Daily YouTube Automation Workflow ===');

      // Step 1: Generate video
      logger.info('Step 1: Generating video with Gemini Veo...');
      const videoResult = await this.geminiService.generateCompleteVideo();

      logger.success('Video generated successfully', {
        videoPath: videoResult.videoPath,
        title: videoResult.metadata.title,
      });

      // Step 2: Upload to YouTube
      logger.info('Step 2: Uploading video to YouTube...');
      const uploadResult = await this.youtubeUploader.uploadCompleteVideo(
        videoResult.videoPath,
        videoResult.metadataPath
      );

      logger.success('Video uploaded successfully', {
        videoUrl: uploadResult.videoUrl,
        videoId: uploadResult.videoId,
      });

      logger.info('=== Daily Workflow Completed Successfully ===', {
        videoUrl: uploadResult.videoUrl,
        title: videoResult.metadata.title,
      });

      return {
        success: true,
        videoResult,
        uploadResult,
      };
    } catch (error) {
      logger.error('Error in daily workflow', { 
        error: error.message,
        stack: error.stack,
      });

      return {
        success: false,
        error: error.message,
      };
    } finally {
      this.isRunning = false;
    }
  }

  /**
   * Start the scheduler
   */
  start() {
    try {
      // Validate configuration
      validateConfig();

      logger.info('Starting automation scheduler...', {
        schedule: config.schedule.uploadSchedule,
        niche: config.content.channelNiche,
      });

      // Validate cron expression
      if (!cron.validate(config.schedule.uploadSchedule)) {
        throw new Error(`Invalid cron expression: ${config.schedule.uploadSchedule}`);
      }

      // Schedule the task
      const task = cron.schedule(config.schedule.uploadSchedule, async () => {
        logger.info('Scheduled task triggered');
        await this.executeDailyWorkflow();
      });

      logger.success('Scheduler started successfully', {
        schedule: config.schedule.uploadSchedule,
        nextRun: 'Check cron schedule for next execution time',
      });

      // Keep the process running
      process.on('SIGINT', () => {
        logger.info('Stopping scheduler...');
        task.stop();
        process.exit(0);
      });

      process.on('SIGTERM', () => {
        logger.info('Stopping scheduler...');
        task.stop();
        process.exit(0);
      });

      logger.info('Scheduler is running. Press Ctrl+C to stop.');

      return task;
    } catch (error) {
      logger.error('Error starting scheduler', { error: error.message });
      throw error;
    }
  }

  /**
   * Run workflow immediately (for testing)
   */
  async runNow() {
    try {
      validateConfig();
      logger.info('Running workflow immediately...');
      return await this.executeDailyWorkflow();
    } catch (error) {
      logger.error('Error running workflow', { error: error.message });
      throw error;
    }
  }
}

// Main execution
if (import.meta.url === `file://${process.argv[1]}`) {
  const scheduler = new AutomationScheduler();

  // Check if --now flag is provided
  if (process.argv.includes('--now')) {
    scheduler.runNow().then((result) => {
      if (result.success) {
        logger.success('Workflow completed successfully');
        process.exit(0);
      } else {
        logger.error('Workflow failed');
        process.exit(1);
      }
    });
  } else {
    scheduler.start();
  }
}

export default AutomationScheduler;
