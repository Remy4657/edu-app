import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove unknown properties from the payload
      forbidNonWhitelisted: true, // Throw an error if unknown properties are found in the payload
      transform: true, // Automatically transform payloads to be objects typed according to their DTO classes
      transformOptions: { enableImplicitConversion: true }, // Automatically convert payloads to the required primitive types
    }),
  );

  await app.listen(process.env.PORT ?? 5001);
}
bootstrap();
