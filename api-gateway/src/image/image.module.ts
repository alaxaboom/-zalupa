import { Module } from '@nestjs/common';
import { ImageController } from './image.controller';
import { ImageService } from './image.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { MulterModule } from '@nestjs/platform-express';

@Module({
  imports: [
    MulterModule.register({
      dest: './uploads',
    }),
    ClientsModule.register([
      {
        name: 'IMAGE_SERVICE',
        transport: Transport.GRPC,
        options: {
          url: 'image-service:50052',
          package: 'image',
          protoPath: join(__dirname, '../../proto/image.proto'),
        },
      },
    ]),
  ],
  controllers: [ImageController],
  providers: [ImageService],
})
export class ImageModule {}