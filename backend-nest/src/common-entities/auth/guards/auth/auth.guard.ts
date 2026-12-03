import { BadRequestException, CanActivate, Injectable, UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { compare } from 'bcrypt';

import { ClientModule } from '@/src/common-entities/client/client.module';

import { AppService } from '@/src/app.service';
import { JwtControlService } from '../../services/jwt-control/jwt-control.service';
import { ClientService } from '@/src/common-entities/client/client.service';

import type { IAdminWithoutRelationFields, IClientAuthData, IJWT, IJWTPayload, IMemberWithoutRelationFields, IRequest, IRequestBody } from '@photographer-project/types';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly _reflector: Reflector,

        private readonly _appService: AppService,
        private readonly _jwtControlService: JwtControlService
    ) { }

    public async canActivate (context: ExecutionContext): Promise<boolean> {
        const clientTypes: string[] | undefined = this._reflector.getAllAndOverride<string[] | undefined>('client-types', [
            context.getHandler(),
            context.getClass()
        ]);

        const req: IRequest = context.switchToHttp().getRequest<IRequest>();
        const requestBody: IRequestBody | null = req.body; 

        if ( req.method !== 'GET' && !requestBody ) throw new BadRequestException('AuthGuard - request body does not exists');

        if ( !clientTypes ) return true;
        if ( req.url !== '/api/auth/in' && ( !req.cookies['__secure_fgp'] || !req.signedCookies['__secure_fgp'] ) ) {
            throw new UnauthorizedException('AuthGuard - cookie __secure_fgp does not exists');
        }

        return this._validateClient(req, requestBody!, clientTypes);
    }

    /**
        * Validate client JWT or / and client password.
        * 
        * @param   req Currently request object.
        * @param   requestBody Currently request body object.
        * @param   requiredClientTypes Client types required to access the current operation.
        * 
        * @returns Result of validation.
    */
    private async _validateClient (req: IRequest, requestBody: IRequestBody, requiredClientTypes: string[]): Promise<boolean> {
        const token: string | undefined = this._jwtControlService.extractTokenFromHeader(req);

        if ( req.url === '/api/auth/in' ) {
            const authClientData: IClientAuthData | undefined = requestBody.auth?.clientData;
            if ( !authClientData ) throw new BadRequestException('AuthGuard - invalid sign client data');

            if ( !authClientData.login || !authClientData.password ) throw new BadRequestException('AuthGuard - invalid auth client data');
            if ( typeof authClientData.login === 'string' || typeof authClientData.password === 'string' ) throw new BadRequestException('AuthGuard - invalid auth client data');

            await this._clientAuthDataValidate(authClientData.login, authClientData.password);

            if ( token ) {
                const tokenIsExistsInDataBase: IJWT | null = await this._jwtControlService.checkTokenIsExistsInDataBase(token);
                if ( tokenIsExistsInDataBase ) await this._jwtControlService.addRevokedToken(token);
            }
        } else {
            let validatedClientPayload: IJWTPayload | null = null;

            try {
                validatedClientPayload = await this._jwtControlService.tokenValidate(req.cookies['__secure_fgp'] ?? req.signedCookies['__secure_fgp'], token);
            } catch { }

            if ( req.url === '/api/auth/getActiveClient' ) req.activeClientData = validatedClientPayload ? validatedClientPayload : undefined;
            else if ( !( req.url in [ '/api/auth/up', '/api/auth/out' ] ) ) {
                if ( !validatedClientPayload ) throw new UnauthorizedException(`AuthGuard - access token is invalid, token - ${ token }`);
                const { type: clientType, login: clientLogin } = validatedClientPayload;

                if ( requiredClientTypes.some(requiredClientType => requiredClientType === clientType!) ) {
                    throw new UnauthorizedException(`AuthGuard - client does not have rights to access the resource, token - ${ token }`);
                }
                
                const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
                const existingClientData: IAdminWithoutRelationFields | IMemberWithoutRelationFields | null = await clientServiceRef.checkAnyClientDataExists(clientLogin);
                
                if ( !existingClientData ) {
                    throw new UnauthorizedException(`AuthGuard - client instance does not exists, login - ${ validatedClientPayload.login }`);
                }
                
                req.activeClientData = validatedClientPayload;
            }
        }

        return true;
    }

    /**
        * Validate client auth data.
        * 
        * @param   clientLogin Client login for sign.
        * @param   clientPassword Client password for sign.
        * 
        * @returns Client data without relations.
    */
    private async _clientAuthDataValidate (clientLogin: string, clientPassword: string): Promise<void> {
        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        const existingClientData: IAdminWithoutRelationFields | IMemberWithoutRelationFields | null = await clientServiceRef.checkAnyClientDataExists(clientLogin);
        if ( !existingClientData ) throw new UnauthorizedException('AuthGuard - client instance does not exists');
    
        const passwordIsValid: boolean = await compare(clientPassword, existingClientData.password);
        if ( !passwordIsValid ) throw new UnauthorizedException('AuthGuard - client password invalid');
    }
}