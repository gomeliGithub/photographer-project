import { createParamDecorator, ExecutionContext } from '@nestjs/common';

import type { IRequest } from '@photographer-project/types';

export const BodyWithContext = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): IRequest => {
        const request: IRequest = ctx.switchToHttp().getRequest();
        return request;
    }
);