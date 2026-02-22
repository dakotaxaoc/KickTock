import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto';

/**
 * AuthController — точка входа для HTTP-запросов, связанных с авторизацией.
 * Декоратор @Controller('auth') означает, что все роуты начинаются с /auth.
 */
@Controller('auth')
export class AuthController {
    // Опять Dependency Injection: NestJS передаст сюда AuthService
    constructor(private authService: AuthService) { }

    /**
     * POST /auth/register
     * @Body() — декоратор, который "вытаскивает" тело запроса (JSON)
     * и автоматически преобразует его в объект RegisterDto.
     */
    @Post('register')
    async register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    /**
     * POST /auth/login
     * Аналогично: получаем LoginDto из тела запроса.
     */
    @Post('login')
    async login(@Body() dto: LoginDto) {
        return this.authService.login(dto);
    }
}
