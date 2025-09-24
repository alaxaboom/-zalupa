import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Image } from './image.entity';
import { CreateImageDto } from './dto/create-image.dto';
import { Queue } from 'bull';
import { InjectQueue } from '@nestjs/bull';
import * as Minio from 'minio';

@Injectable()
export class ImageService {
  private minioClient: Minio.Client;

  constructor(
    @InjectRepository(Image)
    private imageRepository: Repository<Image>,
    @InjectQueue('image-queue') private imageQueue: Queue,
  ) {
    this.minioClient = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'minio',
      port: parseInt(process.env.MINIO_PORT, 10) || 9000,
      useSSL: false,
      accessKey: process.env.MINIO_ACCESS_KEY || 'minio',
      secretKey: process.env.MINIO_SECRET_KEY || 'minio123',
    });
  }

  async create(createImageDto: CreateImageDto): Promise<Image> {
    const image = this.imageRepository.create(createImageDto);
    await this.imageRepository.save(image);
    
    // Add to processing queue
    await this.imageQueue.add('process-image', {
      imageId: image.id,
    });

    return image;
  }

  async findOneById(id: number): Promise<Image> {
    const image = await this.imageRepository.findOne({ where: { id } });
    if (!image) {
      throw new NotFoundException('Image not found');
    }
    return image;
  }

  async findLastByUserId(userId: number): Promise<Image | null> {
    return this.imageRepository.findOne({
      where: { userId },
      order: { uploadedAt: 'DESC' },
    });
  }

  async updateStatus(id: number, status: 'pending' | 'processing' | 'completed' | 'failed'): Promise<void> {
    await this.imageRepository.update(id, { status });
  }

  async uploadFile(file: Express.Multer.File, userId: number): Promise<Image> {
    const bucketName = process.env.MINIO_BUCKET_NAME || 'images';
    
    // Ensure bucket exists
    const bucketExists = await this.minioClient.bucketExists(bucketName);
    if (!bucketExists) {
      await this.minioClient.makeBucket(bucketName, 'us-east-1');
    }

    const fileName = `${Date.now()}-${file.originalname}`;
    await this.minioClient.putObject(bucketName, fileName, file.buffer);

    return this.create({
      originalName: file.originalname,
      filePath: fileName,
      userId,
      status: 'pending',
    });
  }

  async getFileUrl(filePath: string): Promise<string> {
    const bucketName = process.env.MINIO_BUCKET_NAME || 'images';
    return this.minioClient.presignedUrl('GET', bucketName, filePath, 24 * 60 * 60);
  }
}