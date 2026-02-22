import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * JWT Strategy — извлекает токен из заголовка Authorization,
 * проверяет подпись и возвращает пользователя.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      // Откуда брать токен: из заголовка "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      // Не игнорировать истёкшие токены
      ignoreExpiration: false,
      // Секретный ключ для проверки подписи
      secretOrKey: process.env.JWT_SECRET || 'super-secret-key-change-me',
    });
  }

  /**
   * Этот метод вызывается ПОСЛЕ успешной проверки токена.
   * payload — это данные, которые мы "зашили" в токен (sub, username).
   * Возвращаемый объект будет доступен в request.user.
   */
  async validate(payload: { sub: number; username: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('Пользователь не найден');
    }

    // Возвращаем объект без пароля (безопасность!)
    const { password, ...result } = user;
    return result;
  }
}