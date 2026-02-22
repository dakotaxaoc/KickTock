import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Декоратор @CurrentUser() извлекает пользователя из request.user.
 * Использование: @CurrentUser() user: User
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);