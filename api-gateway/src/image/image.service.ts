import { Injectable } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';
import { UploadImageRequest, UploadImageResponse, GetLastImageRequest, GetLastImageResponse } from '../proto/image/image';

interface ImageService {
  uploadImage(data: UploadImageRequest): Observable<UploadImageResponse>;
  getLastImage(data: GetLastImageRequest): Observable<GetLastImageResponse>;
}

@Injectable()
export class ImageService {
  private imageService: ImageService;

  constructor(@Inject('IMAGE_SERVICE') private client: ClientGrpc) {}

  onModuleInit() {
    this.imageService = this.client.getService<ImageService>('ImageService');
  }

  uploadImage(file: Express.Multer.File, userId: number): Observable<UploadImageResponse> {
    return this.imageService.uploadImage({
      data: file.buffer,
      name: file.originalname,
      userId,
    });
  }

  getLastImage(userId: number): Observable<GetLastImageResponse> {
    return this.imageService.getLastImage({ userId });
  }
}