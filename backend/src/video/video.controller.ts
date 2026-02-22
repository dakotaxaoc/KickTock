import {
    Controller,
    Get,
    Post,
    Delete,
    Param,
    Body,
    Query,
    UseGuards,
    UseInterceptors,
    UploadedFile,
    ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import VideoService from './video.service';
import { CreateVideoDto } from './dto';
import { JwtAuthGuard } from '../auth/guards';
import { CurrentUser } from '../auth/decorators';
import { OptionalJwtGuard } from '../auth/guards/optional-jwt.guard';

@Controller('videos')
export class VideoController {
    constructor(private videoService: VideoService) { }

    // POST /videos — загрузить видео
    @Post()
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(
        FileInterceptor('video', {
            storage: diskStorage({
                destination: './uploads/videos',
                filename: (req, file, cb) => {
                    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
                    cb(null, uniqueSuffix + extname(file.originalname));
                },
            }),
            limits: { fileSize: 50 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
              if (file.mimetype.startsWith('video/')) {
                cb(null, true);
              } else {
                cb(new Error('Only video files are allowed'), false);
              }
            },
        }),
    )
    async upload(
      @CurrentUser() user: any,
      @UploadedFile() file: Express.Multer.File,
      @Body() dto: CreateVideoDto,
    ) {
      return this.videoService.create(user.id, file, dto);
    }

    // GET /videos/feed — лента
  @Get('feed')
  @UseGuards(OptionalJwtGuard)  // 👈 Опциональная проверка токена
  async getFeed(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @CurrentUser() user?: any,  // 👈 ДОБАВЬ! Теперь может быть null
  ) {
    return this.videoService.getFeed(
      parseInt(page) || 1,
      parseInt(limit) || 10,
      user?.id  // 👈 Теперь TypeScript не ругается! user может быть null
    );
  }

    // GET /videos/:id — получить видео
    @Get(':id')
    async getById(@Param('id', ParseIntPipe) id: number) {
        return this.videoService.findById(id);
    }

    // DELETE /videos/:id — удалить видео
    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    async delete(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
        return this.videoService.delete(id, user.id);
    }

    // POST /videos/:id/like — лайкнуть/анлайкнуть
    @Post(':id/like')
    @UseGuards(JwtAuthGuard)
    async like(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
        return this.videoService.like(id, user.id);
    }

    // GET /videos/:id/liked — проверить лайк
    @Get(':id/liked')
    @UseGuards(JwtAuthGuard)
    async isLiked(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
        return this.videoService.isLiked(id, user.id);
    }
}
