import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVideoDto } from './dto';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
class VideoService {
    constructor(private prisma: PrismaService,
                private cloudinary: CloudinaryService) { }

    // Создать видео
  async create(userId: number, file: Express.Multer.File, dto: CreateVideoDto) {

    // @ts-ignore
    const video = await this.prisma.video.create({
      data: {
        title: dto.title,
        description: dto.description,
        videoUrl: '',  // URL из облака!
        thumbnailUrl: '',
        status: 'processing',
        userId,
      },
      include: {
        user: {
          select: { id: true, username: true, avatarUrl: true },
        },
        _count: {
          select: { likes: true, comments: true },
        },
      },
    });
    this.uploadToCloudinaryAsync(video.id, file.path);
    return video;
  }

    private async uploadToCloudinaryAsync(videoId: number, filePath: string) {
      try {
        const result = await this.cloudinary.uploadVideo(filePath);
        const optimizedUrl = result.secure_url.replace('/upload/', '/upload/q_auto,f_auto/')

          await this.prisma.video.update({
            where: { id: videoId },
            data: {
              videoUrl: optimizedUrl,
              thumbnailUrl: result.secure_url.replace('/upload/', '/upload/so_1/'),
              status: 'ready',
            },
          });
        // Удаляем локальный файл
        const { unlink } = require('fs').promises;
        await unlink(filePath);
      } catch (error) {
        console.error('Cloudinary upload failed:', error);
        // Помечаем видео как "failed"
        await this.prisma.video.update({
          where: { id: videoId },
          data: { status: 'failed' },
        });

        const { unlink } = require('fs').promises;
        await unlink(filePath)
      }
    }

    // Получить ленту (For You) — последние видео
    async getFeed(page: number = 1, limit: number = 10, userId?: number) {
        const skip = (page - 1) * limit;
        const videos = await this.prisma.video.findMany({
            where: { status: 'ready' },
            skip,
            take: limit,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: { id: true, username: true, avatarUrl: true },
                },
                _count: {
                    select: { likes: true, comments: true },
                },
                likes: userId ? {
                  where: { userId },
                  select: { id: true },
                } : false
            },
        });
        return videos.map(video => ({
          ...video,
          isLiked: video.likes?.length > 0,
          likes: undefined
        }))
    }

    // Получить видео пользователя
    async getByUserId(userId: number) {
        return this.prisma.video.findMany({
            where: { userId, status: 'ready' },
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: { likes: true, comments: true },
                },
            },
        });
    }

    // Получить одно видео по ID
    async findById(id: number) {
        const video = await this.prisma.video.findUnique({
            where: { id },
            include: {
                user: {
                    select: { id: true, username: true, avatarUrl: true },
                },
                _count: {
                    select: { likes: true, comments: true },
                },
            },
        });

        if (!video) {
            throw new NotFoundException('Видео не найдено');
        }

        // Увеличиваем счётчик просмотров
        await this.prisma.video.update({
            where: { id },
            data: { views: { increment: 1 } },
        });

        return video;
    }

    // Удалить видео (только автор)
    async delete(videoId: number, userId: number) {
        const video = await this.prisma.video.findUnique({
            where: { id: videoId },
        });

        if (!video) {
            throw new NotFoundException('Видео не найдено');
        }

        if (video.userId !== userId) {
            throw new NotFoundException('Нет прав на удаление');
        }

        await this.prisma.video.delete({ where: { id: videoId } });
        return { message: 'Видео удалено' };
    }

    // Лайкнуть видео
    async like(videoId: number, userId: number) {
        try {
            await this.prisma.like.create({
                data: { videoId, userId },
            });
            return { message: 'Лайк добавлен' };
        } catch {
            // Если лайк уже есть — удаляем (toggle)
            await this.prisma.like.delete({
                where: { userId_videoId: { userId, videoId } },
            });
            return { message: 'Лайк убран' };
        }
    }

    // Проверить, лайкнул ли пользователь видео
    async isLiked(videoId: number, userId: number) {
        const like = await this.prisma.like.findUnique({
            where: { userId_videoId: { userId, videoId } },
        });
        return { liked: !!like };
    }
}

export default VideoService;
