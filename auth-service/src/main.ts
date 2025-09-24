import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // gRPC microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      url: '0.0.0.0:50051',
      package: 'auth',
      protoPath: join(__dirname, '../proto/auth.proto'),
    },
  });

  await app.startAllMicroservices();
  await app.listen(3001);
  console.log(`Auth service is running on: ${await app.getUrl()}`);
}
bootstrap();