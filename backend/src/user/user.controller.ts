import { Controller, Get, Patch, Post, Delete, Param, Body, UseGuards, ParseIntPipe } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto';
import { JwtAuthGuard } from '../auth/guards';
import { CurrentUser } from '../auth/decorators';

@Controller('users')
export class UserController {
    constructor(private userService: UserService) { }

    // GET /users/me — получить свой профиль
    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getMe(@CurrentUser() user: any) {
        return this.userService.findById(user.id);
    }

    // PATCH /users/me — обновить свой профиль
    @Patch('me')
    @UseGuards(JwtAuthGuard)
    async updateMe(@CurrentUser() user: any, @Body() dto: UpdateUserDto) {
      return this.userService.update(user.id, dto);
    }


  @Get(':id/is-following')
  @UseGuards(JwtAuthGuard)
  async isFollowing(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
    return this.userService.isFollowing(user.id, id);
  }

  // GET /users/:id/videos — видео пользователя
  @Get(':id/videos')
  async getVideos(@Param('id', ParseIntPipe) id: number) {
    return this.userService.getVideos(id);
  }

    // GET /users/:id — получить профиль по ID
    @Get(':id')
    async getById(@Param('id', ParseIntPipe) id: number) {
        return this.userService.findById(id);
    }

    // POST /users/:id/follow — подписаться
    @Post(':id/follow')
    @UseGuards(JwtAuthGuard)
    async follow(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
        return this.userService.follow(user.id, id);
    }

    // DELETE /users/:id/follow — отписаться
    @Delete(':id/follow')
    @UseGuards(JwtAuthGuard)
    async unfollow(@CurrentUser() user: any, @Param('id', ParseIntPipe) id: number) {
        return this.userService.unfollow(user.id, id);
    }
}
