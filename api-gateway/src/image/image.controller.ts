import { Controller, Post, UploadedFile, UseInterceptors, UseGuards, Get, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';
import { ImageService } from './image.service';

@Controller('images')
export class ImageController {
  constructor(private readonly imageService: ImageService) {}

  @Post('upload')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('file'))
  async uploadImage(@UploadedFile() file: Express.Multer.File, @Req() req) {
    return this.imageService.uploadImage(file, req.user.userId);
  }

  @Get('last')
  @UseGuards(AuthGuard('jwt'))
  async getLastImage(@Req() req) {
    return this.imageService.getLastImage(req.user.userId);
  }
}