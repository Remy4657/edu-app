import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { User } from './user/entities/user.entity';
import { CourseModule } from './course/course.module';
import { PurchaseModule } from './purchase/purchase.module';
import { LessonModule } from './lesson/lesson.module';
import { Purchase } from './purchase/entities/purchase.entity';
import { Lesson } from './lesson/entities/lesson.entity';
import { Course } from './course/entities/course.entity';
import { RefreshTokenModule } from './refresh-token/refresh-token.module';
import { RefreshToken } from './refresh-token/entities/refresh-token.entity';
import { ChapterModule } from './chapter/chapter.module';
import { Chapter } from './chapter/entities/chapter.entity';
import { RoleModule } from './role/role.module';
import { Role } from './role/entities/role.entity';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    UserModule,
    // cấu hình đọc biến môi trường
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // cấu hình typeorm
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, Course, Chapter, Purchase, Lesson, RefreshToken, Role],
      synchronize: process.env.NODE_ENV !== 'production',
      logging: true,
    }),
    CourseModule,
    PurchaseModule,
    LessonModule,
    RefreshTokenModule,
    ChapterModule,
    RoleModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // {
    //   provide: APP_GUARD,
    //   useClass: JwtAuthGuard,
    // },
  ],
})
export class AppModule {}
