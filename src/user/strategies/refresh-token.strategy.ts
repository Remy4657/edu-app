import { JwtService } from '@nestjs/jwt';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { UserService } from '../user.service';

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
  ) {
    super({
      // LẤY TOKEN TỪ COOKIE (Kiểm tra sự tồn tại ở đây)
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          const token = req?.cookies?.refresh_token;
          if (!token) {
            // Ném lỗi ngay tại đây (hoặc để Passport tự xử lý)
            throw new UnauthorizedException('Refresh token missing');
          }
          return token;
        },
      ]),
      secretOrKey: process.env.REFRESH_SECRET || 'your-secret-key',
      passReqToCallback: true, // Cho phép lấy request để lấy raw token
    });
  }

  // GỌI SERVICE ĐỂ CHECK DB (expiresAt) Ở ĐÂY
  async validate(req: Request, payload: any) {
    console.log('payload refresh: ', payload);
    const refreshToken = req.cookies.refresh_token;
    // kiểm tra có refresh token trong db không và còn hạn không
    const user = await this.userService.validateRefreshToken(refreshToken);
    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    // Tạo access token mới
    const newAccessToken = this.jwtService.sign({
      sub: payload.sub,
      email: payload.email,
    });
    return { newAccessToken }; // gắn vào req.user
  }
}
