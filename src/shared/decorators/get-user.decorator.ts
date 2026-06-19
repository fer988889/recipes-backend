import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user || request.firebaseUser;

    if (!user) return null;

    if (data === 'firebaseUid') return user.firebaseUid || user.uid;

    return data ? user[data] : user;
  },
);
