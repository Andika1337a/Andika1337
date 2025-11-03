import { GoogleGenerativeAI } from '@google/generative-ai';
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const videosDir = path.join(__dirname, '..', '..', 'videos');

if (!fs.existsSync(videosDir)) {
  fs.mkdirSync(videosDir, { recursive: true });
}

export class GeminiVeoService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
  }

  /**
   * Generate video prompt berdasarkan niche channel
   */
  async generateVideoPrompt(niche) {
    try {
      logger.info('Generating video prompt...', { niche });

      const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });

      const promptInstruction = `
Buatkan prompt untuk video AI dengan tema ${niche}.
Prompt harus:
1. Deskriptif dan detail
2. Durasi sekitar ${config.content.videoDuration} detik
3. Menarik dan engaging untuk YouTube
4. Dalam bahasa Indonesia
5. Cocok untuk konten viral

Format output: Hanya berikan prompt video tanpa penjelasan tambahan.
`;

      const result = await model.generateContent(promptInstruction);
      const response = await result.response;
      const videoPrompt = response.text().trim();

      logger.success('Video prompt generated', { prompt: videoPrompt });

      return videoPrompt;
    } catch (error) {
      logger.error('Error generating video prompt', { error: error.message });
      throw error;
    }
  }

  /**
   * Generate video title dan description
   */
  async generateVideoMetadata(videoPrompt) {
    try {
      logger.info('Generating video metadata...');

      const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });

      const metadataInstruction = `
Berdasarkan prompt video berikut:
"${videoPrompt}"

Buatkan:
1. Judul video yang menarik dan SEO-friendly (maksimal 100 karakter)
2. Deskripsi video yang lengkap (minimal 200 karakter)
3. 10 tags yang relevan

Format output dalam JSON:
{
  "title": "judul video",
  "description": "deskripsi lengkap video",
  "tags": ["tag1", "tag2", ...]
}
`;

      const result = await model.generateContent(metadataInstruction);
      const response = await result.response;
      const metadataText = response.text().trim();

      // Extract JSON from response
      const jsonMatch = metadataText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to parse metadata JSON');
      }

      const metadata = JSON.parse(jsonMatch[0]);

      logger.success('Video metadata generated', metadata);

      return metadata;
    } catch (error) {
      logger.error('Error generating video metadata', { error: error.message });
      throw error;
    }
  }

  /**
   * Generate video menggunakan Gemini Veo API
   * Note: Ini adalah placeholder karena Gemini Veo API masih dalam development
   */
  async generateVideo(prompt) {
    try {
      logger.info('Generating video with Gemini Veo...', { prompt });

      // IMPORTANT: Gemini Veo API endpoint (akan disesuaikan saat API tersedia)
      // Untuk saat ini, kita simulasikan proses generate video
      
      const videoFileName = `video_${Date.now()}.mp4`;
      const videoPath = path.join(videosDir, videoFileName);

      // Simulasi API call ke Gemini Veo
      // Dalam implementasi nyata, gunakan endpoint resmi Google
      const apiEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models/veo:generateVideo';
      
      logger.info('Calling Gemini Veo API...');
      
      try {
        // Attempt to call the API (this is a placeholder structure)
        const response = await axios.post(
          apiEndpoint,
          {
            prompt: prompt,
            duration: config.content.videoDuration,
            aspectRatio: '16:9',
            quality: 'high',
          },
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${config.gemini.apiKey}`,
            },
            timeout: 300000, // 5 minutes timeout
          }
        );

        // Download video dari response
        if (response.data && response.data.videoUrl) {
          await this.downloadVideo(response.data.videoUrl, videoPath);
          logger.success('Video generated successfully', { path: videoPath });
          return videoPath;
        }
      } catch (apiError) {
        logger.warn('Gemini Veo API not available yet, creating placeholder', { 
          error: apiError.message 
        });
        
        // Fallback: Create a placeholder file
        // Dalam production, ini harus diganti dengan video asli dari Gemini Veo
        await this.createPlaceholderVideo(videoPath, prompt);
        
        logger.info('Placeholder video created. Replace with actual Gemini Veo integration when API is available.');
        return videoPath;
      }

      return videoPath;
    } catch (error) {
      logger.error('Error generating video', { error: error.message });
      throw error;
    }
  }

  /**
   * Download video dari URL
   */
  async downloadVideo(url, outputPath) {
    try {
      const response = await axios({
        method: 'GET',
        url: url,
        responseType: 'stream',
      });

      const writer = fs.createWriteStream(outputPath);

      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });
    } catch (error) {
      logger.error('Error downloading video', { error: error.message });
      throw error;
    }
  }

  /**
   * Create placeholder video file
   * Ini hanya untuk testing - ganti dengan video asli dari Gemini Veo
   */
  async createPlaceholderVideo(outputPath, prompt) {
    const placeholderContent = `# Placeholder Video
# Prompt: ${prompt}
# Generated at: ${new Date().toISOString()}
# 
# IMPORTANT: This is a placeholder file.
# In production, this should be replaced with actual video from Gemini Veo API.
# 
# To integrate with Gemini Veo:
# 1. Wait for official Gemini Veo API release
# 2. Update the API endpoint in generateVideo() method
# 3. Implement proper video download and storage
`;

    fs.writeFileSync(outputPath, placeholderContent);
    logger.info('Placeholder video file created', { path: outputPath });
  }

  /**
   * Main workflow untuk generate video lengkap
   */
  async generateCompleteVideo(niche = null) {
    try {
      const targetNiche = niche || config.content.channelNiche;
      
      logger.info('Starting complete video generation workflow...', { niche: targetNiche });

      // Step 1: Generate prompt
      const videoPrompt = await this.generateVideoPrompt(targetNiche);

      // Step 2: Generate metadata
      const metadata = await this.generateVideoMetadata(videoPrompt);

      // Step 3: Generate video
      const videoPath = await this.generateVideo(videoPrompt);

      // Step 4: Save metadata
      const metadataPath = videoPath.replace('.mp4', '_metadata.json');
      fs.writeFileSync(metadataPath, JSON.stringify({
        prompt: videoPrompt,
        ...metadata,
        generatedAt: new Date().toISOString(),
      }, null, 2));

      logger.success('Complete video generation finished', {
        videoPath,
        metadataPath,
        metadata,
      });

      return {
        videoPath,
        metadataPath,
        metadata,
      };
    } catch (error) {
      logger.error('Error in complete video generation', { error: error.message });
      throw error;
    }
  }
}
