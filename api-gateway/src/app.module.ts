import { Module } from '@nestjs/common';
import { ImageModule } from './image/image.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    ConfigModule.forRoot(),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    AuthModule,
    ImageModule,
  ],
})
export class AppModule {}