import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

export class YouTubeUploader {
  constructor() {
    this.oauth2Client = null;
    this.youtube = null;
    this.initializeAuth();
  }

  /**
   * Initialize OAuth2 client
   */
  initializeAuth() {
    try {
      this.oauth2Client = new google.auth.OAuth2(
        config.youtube.clientId,
        config.youtube.clientSecret,
        config.youtube.redirectUri
      );

      // Set refresh token
      if (config.youtube.refreshToken) {
        this.oauth2Client.setCredentials({
          refresh_token: config.youtube.refreshToken,
        });
      }

      this.youtube = google.youtube({
        version: 'v3',
        auth: this.oauth2Client,
      });

      logger.info('YouTube API initialized successfully');
    } catch (error) {
      logger.error('Error initializing YouTube API', { error: error.message });
      throw error;
    }
  }

  /**
   * Generate authorization URL untuk mendapatkan refresh token
   */
  getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/youtube.upload',
      'https://www.googleapis.com/auth/youtube',
    ];

    const authUrl = this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      prompt: 'consent',
    });

    return authUrl;
  }

  /**
   * Exchange authorization code untuk refresh token
   */
  async getRefreshToken(code) {
    try {
      const { tokens } = await this.oauth2Client.getToken(code);
      logger.success('Refresh token obtained', { 
        refresh_token: tokens.refresh_token 
      });
      return tokens.refresh_token;
    } catch (error) {
      logger.error('Error getting refresh token', { error: error.message });
      throw error;
    }
  }

  /**
   * Upload video ke YouTube
   */
  async uploadVideo(videoPath, metadata) {
    try {
      logger.info('Starting video upload to YouTube...', { 
        videoPath, 
        title: metadata.title 
      });

      // Verify file exists
      if (!fs.existsSync(videoPath)) {
        throw new Error(`Video file not found: ${videoPath}`);
      }

      const fileSize = fs.statSync(videoPath).size;
      logger.info('Video file details', { 
        path: videoPath, 
        size: `${(fileSize / 1024 / 1024).toFixed(2)} MB` 
      });

      // Prepare video metadata
      const videoMetadata = {
        snippet: {
          title: metadata.title,
          description: metadata.description,
          tags: metadata.tags || [],
          categoryId: config.video.categoryId,
          defaultLanguage: config.video.language,
        },
        status: {
          privacyStatus: config.video.privacyStatus,
          selfDeclaredMadeForKids: false,
        },
      };

      // Upload video
      const response = await this.youtube.videos.insert({
        part: ['snippet', 'status'],
        requestBody: videoMetadata,
        media: {
          body: fs.createReadStream(videoPath),
        },
      });

      const videoId = response.data.id;
      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

      logger.success('Video uploaded successfully', {
        videoId,
        videoUrl,
        title: metadata.title,
      });

      return {
        videoId,
        videoUrl,
        response: response.data,
      };
    } catch (error) {
      logger.error('Error uploading video to YouTube', { 
        error: error.message,
        details: error.response?.data || error,
      });
      throw error;
    }
  }

  /**
   * Update video thumbnail (optional)
   */
  async updateThumbnail(videoId, thumbnailPath) {
    try {
      if (!fs.existsSync(thumbnailPath)) {
        throw new Error(`Thumbnail file not found: ${thumbnailPath}`);
      }

      logger.info('Updating video thumbnail...', { videoId, thumbnailPath });

      await this.youtube.thumbnails.set({
        videoId: videoId,
        media: {
          body: fs.createReadStream(thumbnailPath),
        },
      });

      logger.success('Thumbnail updated successfully', { videoId });
    } catch (error) {
      logger.error('Error updating thumbnail', { error: error.message });
      throw error;
    }
  }

  /**
   * Get channel information
   */
  async getChannelInfo() {
    try {
      const response = await this.youtube.channels.list({
        part: ['snippet', 'statistics'],
        mine: true,
      });

      if (response.data.items && response.data.items.length > 0) {
        const channel = response.data.items[0];
        logger.info('Channel info retrieved', {
          title: channel.snippet.title,
          subscribers: channel.statistics.subscriberCount,
        });
        return channel;
      }

      throw new Error('No channel found');
    } catch (error) {
      logger.error('Error getting channel info', { error: error.message });
      throw error;
    }
  }

  /**
   * List recent uploads
   */
  async listRecentUploads(maxResults = 10) {
    try {
      const response = await this.youtube.search.list({
        part: ['snippet'],
        forMine: true,
        type: ['video'],
        order: 'date',
        maxResults: maxResults,
      });

      logger.info('Recent uploads retrieved', { 
        count: response.data.items.length 
      });

      return response.data.items;
    } catch (error) {
      logger.error('Error listing recent uploads', { error: error.message });
      throw error;
    }
  }

  /**
   * Complete workflow: Upload video dengan metadata
   */
  async uploadCompleteVideo(videoPath, metadataPath) {
    try {
      logger.info('Starting complete upload workflow...', { 
        videoPath, 
        metadataPath 
      });

      // Read metadata
      const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));

      // Upload video
      const uploadResult = await this.uploadVideo(videoPath, metadata);

      // Save upload result
      const resultPath = videoPath.replace('.mp4', '_upload_result.json');
      fs.writeFileSync(resultPath, JSON.stringify({
        ...uploadResult,
        uploadedAt: new Date().toISOString(),
        originalMetadata: metadata,
      }, null, 2));

      logger.success('Complete upload workflow finished', {
        videoId: uploadResult.videoId,
        videoUrl: uploadResult.videoUrl,
      });

      return uploadResult;
    } catch (error) {
      logger.error('Error in complete upload workflow', { 
        error: error.message 
      });
      throw error;
    }
  }
}
