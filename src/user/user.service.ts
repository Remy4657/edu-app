import * as bcrypt from 'bcrypt';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SignupDto } from './dto/sign-up.dto';
import { SigninDto } from './dto/sign-in.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { RefreshToken } from '../refresh-token/entities/refresh-token.entity';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(RefreshToken)
    private refreshTokenRepository: Repository<RefreshToken>,
    private jwtService: JwtService,
  ) {}
  async signUp(signupDto: SignupDto) {
    const { email, password, name } = signupDto;
    const isExistedEmail = await this.userRepository.findOne({
      where: { email },
    });
    if (isExistedEmail) {
      throw new ConflictException('Email đã được sử dụng');
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    //  Tạo user mới
    const newUser = this.userRepository.create({
      name,
      email,
      password: hashedPassword,
    });

    //  Lưu vào database
    const savedUser = await this.userRepository.save(newUser);

    //  Trả về thông tin user (ẩn mật khẩu)
    const { password: _, ...result } = savedUser;
    return result;
  }
  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }

  async signIn(user: User, res: any) {
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    // Lưu refresh token vào database
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    const newRefreshToken = this.refreshTokenRepository.create({
      token: refreshToken,
      userId: user.id,
      expiresAt,
      isRevoked: false,
    });

    await this.refreshTokenRepository.save(newRefreshToken);

    // Set cookie cho accessToken và refreshToken
    res.cookie('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // chỉ gửi qua HTTPS
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000, // 15 phút
    });
    res.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 ngày
    });

    return { message: 'Login successful' };
  }

  async signout(refreshToken: string, res: any) {
    // Thu hồi refresh token
    if (refreshToken) {
      await this.refreshTokenRepository.update(
        { token: refreshToken },
        { isRevoked: true },
      );
    }
    // Xóa cookie
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { message: 'Logged out' };
  }
  async refreshAccessToken(refreshToken: string, res: any) {
    // Tìm refresh token trong DB, chưa bị thu hồi và còn hạn
    const storedToken = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken, isRevoked: false },
      relations: { user: true },
    });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Verify token signature
    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken);
    } catch (err) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Tạo access token mới
    const newAccessToken = this.jwtService.sign({
      sub: payload.sub,
      email: payload.email,
    });

    // Set cookie access token mới
    res.cookie('access_token', newAccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000,
    });

    return { message: 'Access token refreshed' };
  }
  findAll() {
    return `This action returns all user`;
  }

  // findOne(id: number) {
  //   return `This action returns a #${id} user`;
  // }

  // update(id: number, updateUserDto: UpdateUserDto) {
  //   return `This action updates a #${id} user`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} user`;
  // }
}
