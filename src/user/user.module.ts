import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { RefreshToken } from '../refresh-token/entities/refresh-token.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';

@Module({
  controllers: [UserController],
  providers: [UserService, JwtStrategy, RefreshTokenStrategy],
  imports: [
    TypeOrmModule.forFeature([User, RefreshToken]),
    PassportModule, // bật passport
    JwtModule.register({
      // cung cap JwtService để tạo token
      global: true,
      secret: process.env.JWT_SECRET || 'your-secret-key', // key để tạo token
      signOptions: { expiresIn: '15m' },
    }),
  ],
})
export class UserModule {}
