import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard — использует JwtStrategy для проверки токена.
 * Просто наследуется от AuthGuard('jwt').
 * 'jwt' — это имя стратегии (по умолчанию для passport-jwt).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}