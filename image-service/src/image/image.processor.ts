import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable } from '@nestjs/common';
import { ImageService } from './image.service';
import * as sharp from 'sharp';

@Processor('image-queue')
@Injectable()
export class ImageProcessor {
  constructor(private imageService: ImageService) {}

  @Process('process-image')
  async processImage(job: Job<{ imageId: number }>) {
    const { imageId } = job.data;
    const image = await this.imageService.findOneById(imageId);

    try {
      await this.imageService.updateStatus(image.id, 'processing');
      
      const bucketName = process.env.MINIO_BUCKET_NAME || 'images';
      const minioClient = this.imageService['minioClient'];
      
      // Get the original image
      const originalImageStream = await minioClient.getObject(bucketName, image.filePath);
      const chunks = [];
      for await (const chunk of originalImageStream) {
        chunks.push(chunk);
      }
      const originalImageBuffer = Buffer.concat(chunks);

      // Process with sharp
      const processedImageBuffer = await sharp(originalImageBuffer)
        .webp({ quality: 80 })
        .toBuffer();

      // Get image dimensions
      const metadata = await sharp(originalImageBuffer).metadata();
      
      // Upload processed image
      const processedFileName = `processed-${image.filePath.replace(/\.[^/.]+$/, '')}.webp`;
      await minioClient.putObject(bucketName, processedFileName, processedImageBuffer);

      // Update image record
      await this.imageService['imageRepository'].update(image.id, {
        status: 'completed',
        width: metadata.width,
        height: metadata.height,
        filePath: processedFileName,
      });

    } catch (error) {
      console.error('Image processing error:', error);
      await this.imageService.updateStatus(image.id, 'failed');
      throw error;
    }
  }
}