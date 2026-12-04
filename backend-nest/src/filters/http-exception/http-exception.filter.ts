import { ExceptionFilter, Catch, HttpException } from '@nestjs/common';
import type { ArgumentsHost } from '@nestjs/common';
import type { HttpArgumentsHost } from '@nestjs/common/interfaces';
import type { Response } from 'express';

import { 
    PrismaClientInitializationError, 
    PrismaClientKnownRequestError, 
    PrismaClientRustPanicError, 
    PrismaClientUnknownRequestError, 
    PrismaClientValidationError 
} from '@prisma/client/runtime/library';

import { AppService } from '@/src/app.service';

import type { IRequest } from '@photographer-project/types';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
    constructor (private readonly _appService: AppService) { }

    async catch (exception: HttpException, host: ArgumentsHost) {
        const ctx: HttpArgumentsHost = host.switchToHttp();
        const res: Response = ctx.getResponse<Response>();
        const req: IRequest = ctx.getRequest<IRequest>();
        const status: number = exception.getStatus();

        let errorMessage: string | string[];
        let httpStatus: number;

        if ( exception instanceof PrismaClientRustPanicError || exception instanceof PrismaClientKnownRequestError ||
            exception instanceof PrismaClientUnknownRequestError || exception instanceof PrismaClientInitializationError
        ) {
            httpStatus = 400;
            errorMessage = exception.message;
        } else if ( exception instanceof PrismaClientValidationError ) {
            httpStatus = 422;
            errorMessage = exception.message;
        } else {
            const errorData: string | object = exception.getResponse();
            const rawMessage: string | string[] = typeof errorData === 'object' && 'message' in errorData
                ? ( errorData as { message: string | string[] } ).message
                : exception.message
            ;
            errorMessage = Array.isArray(rawMessage) ? rawMessage[0] : rawMessage;

            if ( status >= 400 && status <= 499 ) {
                httpStatus = status;
            } else {
                httpStatus = 500;
                errorMessage = errorMessage || [
                    'Sorry! Something went to wrong. Please try again later',
                ];
            }
        }
        
        await this._appService.logLineAsync(`${ req.url } ${ status } ${ errorMessage }`, true, 'http');

        res.status(status).json({
            statusCode: httpStatus,
            error: errorMessage,
            timestamp: new Date().toISOString(),
            path: req.url,
        });
    }
}