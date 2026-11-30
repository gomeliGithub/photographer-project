import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import Redis from 'ioredis';

@Global()
@Module({
    providers: [
        {
            provide: 'REDIS_CLIENT',
            useFactory: (configService: ConfigService) => {
                return new Redis({
                    host: configService.getOrThrow('REDIS_HOST'),
                    port: parseInt(configService.getOrThrow('REDIS_PORT'), 10),
                    db: 1
                });
            },
            inject: [ ConfigService ]
        }
    ],
    exports: [ 'REDIS_CLIENT' ],
})
export class RedisModule {}