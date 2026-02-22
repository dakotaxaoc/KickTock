// src/auth/guards/optional-jwt.guard.ts

import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtGuard extends AuthGuard('jwt') {

  async canActivate(context: ExecutionContext): Promise<boolean> {
    try {
      // Пытаемся проверить токен
      await super.canActivate(context);
    } catch {
      // Игнорируем ошибку — разрешаем без токена
    }
    // Всегда разрешаем доступ
    return true;
  }

  // Не выбрасываем ошибку, возвращаем null если нет юзера
  handleRequest(err: any, user: any) {
    return user || null;
  }
}