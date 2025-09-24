export class CreateImageDto {
    originalName: string;
    filePath: string;
    userId: number;
    status: 'pending' | 'processing' | 'completed' | 'failed';
  }