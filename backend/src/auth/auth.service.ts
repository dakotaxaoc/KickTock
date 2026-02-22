import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto';

/**
 * AuthService — сердце авторизации.
 * Здесь вся бизнес-логика: создание пользователя, проверка пароля, генерация токена.
 */
@Injectable()
export class AuthService {

    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const email = dto.email.trim().toLowerCase()
        const username = dto.username.trim()
        // Проверяем уникальность email
        const existingEmail = await this.prisma.user.findUnique({
            where: { email: email },
        });
        if (existingEmail) {
            throw new ConflictException('Email уже занят');
        }

        // Проверяем уникальность username
        const existingUsername = await this.prisma.user.findUnique({
            where: { username: username },
        });
        if (existingUsername) {
            throw new ConflictException('Username уже занят');
        }

        // Хэшируем пароль. Число 10 — это "cost factor" (сколько раундов хэширования).
        // Чем больше — тем безопаснее, но медленнее. 10 — стандарт.
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        // Создаём пользователя в базе
        const user = await this.prisma.user.create({
            data: {
                email: dto.email,
                username: dto.username,
                password: hashedPassword,
            },
        });

        // Генерируем JWT и возвращаем
        return this.generateToken(user.id, user.username);
    }

    /**
     * Логин пользователя.
     * 1. Ищем пользователя по email ИЛИ username.
     * 2. Сравниваем введённый пароль с хэшем в базе.
     * 3. Если всё ок — возвращаем токен.
     */
    async login(dto: LoginDto) {
        // Ищем по email или username (identifier может быть любым)
        const user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { email: dto.identifier },
                    { username: dto.identifier },
                ],
            },
        });

        if (!user) {
            throw new UnauthorizedException('Неверные учётные данные');
        }

        // bcrypt.compare сравнивает введённый пароль с хэшем
        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Неверные учётные данные');
        }

        return this.generateToken(user.id, user.username);
    }

    /**
     * Генерация JWT токена.
     * Payload — это данные, которые "зашиты" внутрь токена.
     * sub (subject) — стандартное поле для ID пользователя.
     */
    private generateToken(userId: number, username: string) {
        const payload = { sub: userId, username };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
}
