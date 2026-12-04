import { Injectable, NestInterceptor } from '@nestjs/common';
import type { ExecutionContext, CallHandler } from '@nestjs/common';
import type { Observable } from 'rxjs';
import type { Response } from 'express';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
    intercept (context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const res: Response = context.switchToHttp().getResponse();

        res.setHeader('Cache-Control', 'no-cache');

        return next.handle();
    }
}