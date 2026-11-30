import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, JwtSecretRequestType, JwtService } from '@nestjs/jwt';
import type { Algorithm } from 'jsonwebtoken';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AuthGuard } from './guards/auth/auth.guard';

import { AuthController } from './auth.controller';

import { AppService } from '@/src/app.service';
import { AuthService } from './services/auth/auth.service';
import { JwtControlService } from './services/jwt-control/jwt-control.service';

@Module({
    imports: [ 
        PrismaModule,
        JwtModule.registerAsync({
            global: true,
            imports: [ ConfigModule ],
            useFactory: async ( configService: ConfigService ) => ({
                secret: configService.getOrThrow<string>('JWT_SECRETCODE'),
                signOptions: { 
                    algorithm: configService.getOrThrow<Algorithm>('JWT_SIGNVERIFAY_SIGNATURE_ALGORITHM'),
                    expiresIn: configService.getOrThrow<string>('JWT_EXPIRESIN_TIME')
                },
                verifyOptions: {
                    algorithms: [ configService.getOrThrow<Algorithm>('JWT_SIGNVERIFAY_SIGNATURE_ALGORITHM') ]
                },
                secretOrKeyProvider: ( requestType: JwtSecretRequestType ) => {
                    switch ( requestType ) {
                        case JwtSecretRequestType.SIGN: return configService.getOrThrow<string>('JWT_SECRETCODE');
                        case JwtSecretRequestType.VERIFY: return configService.getOrThrow<string>('JWT_SECRETCODE');
                    }
                }
            }),
            inject: [ ConfigService ]
        }),
    ],
    providers: [ JwtService, AppService, AuthService, JwtControlService, 
        {
            provide: APP_GUARD,
            useClass: AuthGuard
        }
    ],
    controllers: [ AuthController ],
    exports: [ AuthService, JwtControlService ]
})
export class AuthModule {}