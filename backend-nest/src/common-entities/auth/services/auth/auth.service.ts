import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import type { Response } from 'express';

import { hash } from 'bcrypt';

import { ClientModule } from '@/src/common-entities/client/client.module';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';
import { JwtControlService } from '../jwt-control/jwt-control.service';
import { ClientService } from '@/src/common-entities/client/client.service';

import { generate__secure_fgp } from '../../utils/auth.generateKeys.util';

import { IRequest, IClientAuthData, IJWTPayload, IAdminWithoutRelationFields, IMemberWithoutRelationFields } from '@photographer-project/types';

@Injectable()
export class AuthService {
    constructor (
        private readonly _prisma: PrismaService,
        private readonly _jwtService: JwtService,
        private readonly _configService: ConfigService,

        private readonly _appService: AppService,
        private readonly _jwtControlService: JwtControlService
    ) {}

    /**
        * Client registration.
        * 
        * @param   clientData Client data for registration.
    */
    public async signUp (clientData: IClientAuthData): Promise<void> { //////////// ADD TOKEN IN Member //////////////////////
        const { login, password, fullName, email } = clientData;

        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        const existingClientData: IAdminWithoutRelationFields | IMemberWithoutRelationFields | null = await clientServiceRef.checkAnyClientDataExists(login.trim());
        if ( existingClientData ) throw new UnauthorizedException('SignUp - client instance is exists');
        
        const passwordHash: string = await hash(password.trim(), parseInt(process.env['CLIENT_PASSWORD_BCRYPT_SALTROUNDS'] as string, 10));

        await this._prisma.member.create({ 
            data: {
                login: login.trim(),
                password: passwordHash,
                fullName: ( fullName as string ).trim(),
                email: ( email as string ).trim()
            }
        });
    }

    /**
        * Client authorization.
        * 
        * @param   req Currently request object.
        * @param   resp Currently response object.
        * @param   clientLocale Current client language.
        * 
        * @returns JWT for authentication.
    */
    public async signIn (req: IRequest, res: Response, clientLocale: string): Promise<string> {
        const CLIENT_DEFAULT_LOCALE: string = this._configService.getOrThrow<string>('CLIENT_DEFAULT_LOCALE');

        const payload: IJWTPayload = {
            id: ( req.activeClientData as IJWTPayload ).id,
            login: ( req.activeClientData as IJWTPayload ).login,
            type: ( req.activeClientData as IJWTPayload ).type,
            locale: CLIENT_DEFAULT_LOCALE,
            fullName: ( req.activeClientData as IJWTPayload ).fullName,
            email: ( req.activeClientData as IJWTPayload ).email,
            signUpDate: ( req.activeClientData as IJWTPayload ).signUpDate,
            __secure_fgpHash: ""
        }

        const { __secure_fgp, __secure_fgpHash } = generate__secure_fgp();

        payload.__secure_fgpHash = __secure_fgpHash;

        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        await clientServiceRef.registerClientLastActivityLoginTime(req.activeClientData as IJWTPayload, 'signInDate');
        await clientServiceRef.registerClientLastActivityLoginTime(req.activeClientData as IJWTPayload, 'activityDate');

        const access_token: string = await this._jwtService.signAsync(payload, {
            // secret: this._configService.get<string>('JWT_SECRETCODE') as string
        });

        await this._jwtControlService.saveToken(access_token);

        res.cookie('__secure_fgp', __secure_fgp, this._appService.cookieSerializeOptions);

        if ( !clientLocale ) res.cookie('locale', CLIENT_DEFAULT_LOCALE, this._appService.cookieSerializeOptions);

        return access_token;
    }

    /**
        * Client logout.
        * 
        * @param   request Currently request object.
    */
    public async signOut (req: IRequest): Promise<void> {
        const token: string | undefined = this._jwtControlService.extractTokenFromHeader(req);

        if ( !token || token === '' ) throw new UnauthorizedException('SignOut - invalid or does not exists token');

        return this._jwtControlService.addRevokedToken(token);
    }

    /**
        * Get active client via JWT.
        * 
        * @param   req Currently request object.
        * @param   resp Currently response object.
        * @param   clientLocale Current client language.
        * 
        * @returns JWT payload.
    */
    public async getActiveClient (req: IRequest, res?: Response, clientLocale?: string): Promise<IJWTPayload> {
        const token: string | undefined = this._jwtControlService.extractTokenFromHeader(req);

        let validatedClientPayload: IJWTPayload | null = null;

        try {
            if ( token ) validatedClientPayload = await this._jwtControlService.tokenValidate(req, token, true);
        } catch { }

        if ( !validatedClientPayload ) {
            if ( res && !clientLocale ) {
                res.cookie('locale', this._configService.getOrThrow<string>('CLIENT_DEFAULT_LOCALE'), this._appService.cookieSerializeOptions);
            }

            validatedClientPayload = {
                id: null,
                login: null,
                type: null,
                fullName: null,
                email: null,
                signUpDate: null,
                locale: clientLocale ? clientLocale : null 
            };

            return validatedClientPayload;
        } else {
            const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
            const existingClientData: IAdminWithoutRelationFields | IMemberWithoutRelationFields | null = await clientServiceRef.checkAnyClientDataExists(validatedClientPayload.login);
            if ( !existingClientData ) throw new UnauthorizedException('GetActiveClient - client instance does not exists');
        }
        
        delete validatedClientPayload.exp;
        delete validatedClientPayload.iat;

        return validatedClientPayload;
    }
}