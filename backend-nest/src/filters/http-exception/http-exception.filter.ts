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

        let errorMessage: unknown;
        let httpStatus: number;

        if ( exception instanceof PrismaClientRustPanicError ) {
            httpStatus = 400;
            errorMessage = exception.message;
        } else if ( exception instanceof PrismaClientValidationError ) {
            httpStatus = 422;
            errorMessage = exception.message;
        } else if ( exception instanceof PrismaClientKnownRequestError ) {
            httpStatus = 400;
            errorMessage = exception.message;
        } else if ( exception instanceof PrismaClientUnknownRequestError ) {
            httpStatus = 400;
            errorMessage = exception.message;
        } else if ( exception instanceof PrismaClientInitializationError ) {
            httpStatus = 400;
            errorMessage = exception.message;
        } else if ( status && status >= 400 && status <= 499 ) {
            httpStatus = status;
            errorMessage = exception.message;
        } else {
            httpStatus = 500;
            errorMessage = exception.message ?? [
                'Sorry! Something went to wrong. Please try again later',
            ];
        }

        if ( ( req.hasOwnProperty('validatedRequest') && req.validatedRequest === false ) || !req.hasOwnProperty('validatedRequest') ) {
            await this._appService.logLineAsync(`${ req.url } ${ status } ${ errorMessage }`, true, 'http');
        }

        res.status(status).json({
            statusCode: httpStatus,
            error: typeof errorMessage === 'string' ? [errorMessage] : errorMessage,
            timestamp: new Date().toISOString(),
            path: req.url,
        });
    }
}