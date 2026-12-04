import { NestFactory } from '@nestjs/core';
import { type MicroserviceOptions } from '@nestjs/microservices';

import cookieParser from 'cookie-parser';

import { AppModule } from './app.module';
import { AppService } from './app.service';

import { generateCookieSecret, generateJWT_SecretCode } from './common-entities/auth/utils/auth.generateKeys.util';

import { HttpExceptionFilter } from './filters/http-exception/http-exception.filter';

import { BigIntInterceptor } from './interceptors/big-int/big-int.interceptor';
import { CacheInterceptor } from './interceptors/cache/cache.interceptor';

import { createRabbitMQConfigOptions, RabbitMQQueue, RabbitMQRoutingKey } from './common-entities/rabbitmq/rabbitmq.config.options';

async function bootstrap () {
    process.env['JWT_SECRETCODE'] = generateJWT_SecretCode();
    process.env['COOKIE_SECRET'] = generateCookieSecret();

    const app = await NestFactory.create(AppModule, {
        logger: [ 'error', 'warn', 'log' ]
    });

    app.enableShutdownHooks();

    app.enableCors({
        origin: process.env['CORS_ORIGIN'], 
        methods: [ 'GET', 'PUT', 'POST', 'DELETE' ], 
        credentials: true,
        exposedHeaders: [ 'Content-Disposition' ]
    });

    app.use(cookieParser(process.env['COOKIE_SECRET']));

    app.setGlobalPrefix('/api');
    app.getHttpAdapter().getInstance().set('etag', false);

    const appService = app.get(AppService);

    app.useGlobalFilters(new HttpExceptionFilter(appService));
    app.useGlobalInterceptors(new BigIntInterceptor(), new CacheInterceptor());
    
    app.connectMicroservice<MicroserviceOptions>(createRabbitMQConfigOptions(RabbitMQQueue.EMAIL, RabbitMQRoutingKey.EMAIL));
    // app.connectMicroservice<MicroserviceOptions>(createRabbitMQConfigOptions(RabbitMQQueue.IMAGE_PROCESSING, RabbitMQRoutingKey.IMAGE_PROCESSING));

    await app.startAllMicroservices();

    const port: number = process.env['SERVER_API_PORT'] ? parseInt(process.env['SERVER_API_PORT'], 10) : 3000;
    const correctPort: number = isNaN(port) ? 3000 : port;

    await app.listen(correctPort);
}

void bootstrap();