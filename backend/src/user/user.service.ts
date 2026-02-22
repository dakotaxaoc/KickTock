import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить пользователя по ID.
   * Включаем счётчики подписчиков и подписок.
   */
  async findById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            followedBy: true, // Количество подписчиков
            following: true,  // Количество подписок
            videos: true,     // Количество видео
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    const { password, ...result } = user;
    return result;
  }

  /**
   * Обновить профиль пользователя.
   */
  async update(userId: number, dto: UpdateUserDto) {
    // Если меняется username — проверяем уникальность
    if (dto.username) {
      const existing = await this.prisma.user.findUnique({
        where: { username: dto.username },
      });
      if (existing && existing.id !== userId) {
        throw new ConflictException('Username уже занят');
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });

    const { password, ...result } = user;
    return result;
  }

  /** Получить видео в профиль**/

  async getVideos(userId: number) {
    return this.prisma.video.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, username: true, avatarUrl: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
  }

  /**
   * Подписаться на пользователя.
   */
  async follow(followerId: number, followingId: number) {
    if (followerId === followingId) {
      throw new ConflictException('Нельзя подписаться на себя');
    }

    // Проверяем существование пользователя
    const userToFollow = await this.prisma.user.findUnique({
      where: { id: followingId },
    });
    if (!userToFollow) {
      throw new NotFoundException('Пользователь не найден');
    }

    // Создаём подписку (если уже есть — Prisma выдаст ошибку)
    try {
      await this.prisma.follow.create({
        data: {
          followerId,
          followingId,
        },
      });
      return { message: 'Подписка оформлена' };
    } catch {
      throw new ConflictException('Вы уже подписаны на этого пользователя');
    }
  }



  /**
   * Отписаться от пользователя.
   */
  async unfollow(followerId: number, followingId: number) {
    try {
      await this.prisma.follow.delete({
        where: {
          followerId_followingId: {
            followerId,
            followingId,
          },
        },
      });
      return { message: 'Вы отписались' };
    } catch {
      throw new NotFoundException('Вы не подписаны на этого пользователя');
    }
  }

  async isFollowing(followerId: number, followingId: number) {
    const follow = await this.prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId,
          followingId,
        },
      },
    });
    return { isFollowing: !!follow };
  }
}