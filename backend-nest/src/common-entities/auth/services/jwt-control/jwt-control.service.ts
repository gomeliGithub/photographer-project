import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { createHmac } from 'node:crypto';
import ms from 'ms';
import type { StringValue } from 'ms';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';

import type { IRequest, IJWTPayload, IJWT } from '@photographer-project/types';

@Injectable()
export class JwtControlService {
    constructor (
        private readonly _prisma: PrismaService,
        private readonly _jwtService: JwtService,
        private readonly _configService: ConfigService
    ) { }
    /**
        * Get token from header.
        * 
        * @param   req Currently request object.
        * @param   throwError In case of a invalid token, throw an error or not.
        * 
        * @returns Current JWT.
    */
    public extractTokenFromHeader (req: IRequest, throwError = true): string | undefined {
        const [ type, token ] = req.headers.authorization?.split(' ') ?? [];

        if ( !( ( req.url as string ) in [ '/api/auth/up', '/api/auth/in', '/api/auth/getActiveClient', '/api/auth/out' ] ) && !token ) {
            if ( throwError ) {
                if ( req.validatedRequest === false ) throw new UnauthorizedException('ExtractTokenFromHeader - access token does not exists'); //////////////////////
            } return undefined;
        }
        
        return type === 'Bearer' ? token : undefined;
    }
    /**
        * Validate JWT.
        * 
        * @param   req Currently request object.
        * @param   token Current JWT.
        * @param   throwError In case of a validation error, throw an error or not.
        * 
        * @returns JWT payload.
    */
    public async tokenValidate (req: IRequest, token: string, throwError = true): Promise<IJWTPayload | null> {
        let validatedClientPayload: IJWTPayload | null = null;

        try {
            validatedClientPayload = await this._jwtService.verifyAsync<IJWTPayload>(token, { 
                // secret: this._configService.get<string>('JWT_SECRETCODE') as string 
            });
        } catch {
            if ( throwError ) throw new UnauthorizedException(`TokenValidate - access token is invalid, token - ${ token }`);
            else return null;
        } 

        const client__secure_fgpHash: string = this._getSHA256Hash(req.signedCookies['__secure_fgp']);
        if ( client__secure_fgpHash !== validatedClientPayload.__secure_fgpHash ) {
            if ( throwError ) throw new UnauthorizedException(`TokenValidate - secure fingerprint hash is invalid, token - ${ token }`);
            else return null;
        }

        if ( !( await this._validateTokenRevokationDate(token) ) ) throw new UnauthorizedException(`TokenValidate - token is revoked, token - ${ token }`);

        return validatedClientPayload;
    }
    /**
        * Revoke JWT in database.
        * 
        * @param   token Current JWT.
    */
    public async addRevokedToken (token: string, unRevokedTokenData?: IJWT): Promise<void> {
        let revokedTokenData: IJWT | null = null;
        if ( !unRevokedTokenData ) revokedTokenData = await this.checkTokenIsRevoked(token);

        if ( !revokedTokenData ) {
            const token_hash: string = this._getSHA256Hash(token);

            await this._prisma.jWT.update({ where: { token_hash }, 
                data: { 
                    revokation_date: new Date(Date.now()), 
                    revoked: true
                } 
            });
        }
    }
    /**
        * Save JWT and JWT hash in database.
        * 
        * @param   token Current JWT.
    */
    public async saveToken (token: string): Promise<void> {
        const token_hash: string = this._getSHA256Hash(token);

        const expires_date: Date = new Date(Date.now() + ms(this._configService.getOrThrow<StringValue>('JWT_EXPIRESIN_TIME')));

        await this._prisma.jWT.create({ 
            data: { 
                token_hash,
                expires_date,
                revokation_date: expires_date
            }
        });
    }
    /**
        * Check a JWT has been revoked or not.
        * 
        * @param   token Current JWT.
        * 
        * @returns Result of validation.
    */
    private async _validateTokenRevokationDate (token: string): Promise<boolean> {
        const revokedTokenData: IJWT | null = await this.checkTokenIsRevoked(token);

        if ( revokedTokenData ) {
            if ( new Date(Date.now()) > revokedTokenData.revokation_date ) return false;
        }

        return true;
    }
    /**
        * Check a JWT has been revoked in database.
        * 
        * @param   token Current JWT.
        * 
        * @returns Revoked JWT.
    */
    public async checkTokenIsRevoked (token: string): Promise<IJWT | null> {
        const token_hash: string = this._getSHA256Hash(token);

        const revokedTokenData: IJWT | null = await this._prisma.jWT.findFirst({ where: { token_hash, revoked: true } });

        return revokedTokenData;
    }
    /**
        * Check a JWT has been is exists in database.
        * 
        * @param   token Current JWT.
        * 
        * @returns Result of checking.
    */
    public async checkTokenIsExistsInDataBase (token: string): Promise<IJWT | null> {
        const token_hash: string = this._getSHA256Hash(token);
        const jwtData: IJWT | null = await this._prisma.jWT.findUnique({ where: { token_hash } });

        return jwtData;
    }

    /**
        *  Get hash from token.
        * 
        * @param   token Current JWT.
        * 
        * @returns Token hash.
    */
    private _getSHA256Hash (str: string): string {
        return createHmac("SHA256", str).digest('hex');
    }
}