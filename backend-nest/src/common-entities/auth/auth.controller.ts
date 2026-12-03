import { Body, Controller, Get, Post, Put, Req, Res, UsePipes } from '@nestjs/common';
import type { Response } from 'express';

import { AuthService } from './services/auth/auth.service';

import { ValidateAuthClientDataPipe } from './pipes/validate-auth-client-data/validate-auth-client-data.pipe';
import { ClientTypes } from '@/src/decorators/client.types.decorator';
import { Cookies } from '@/src/decorators/cookies.decorator';

import type { IRequest, IRequestBody, IJWTPayload } from '@photographer-project/types';

@Controller('/auth')
export class AuthController {
    constructor(
        private readonly _authService: AuthService
    ) { }

    @Post('/up')
    @UsePipes(new ValidateAuthClientDataPipe('up'))
    async signUp (@Body() requestBody: IRequestBody): Promise<void> {
        return this._authService.signUp(requestBody.auth!.clientData!);
    }

    @Put('/in')
    @ClientTypes('admin', 'member')
    @UsePipes(new ValidateAuthClientDataPipe('in'))
    async signIn (@Req() req: IRequest, @Body() requestBody: IRequestBody, @Res({ passthrough: true }) res: Response, @Cookies('locale') clientLocale: string): Promise<string> {
        return this._authService.signIn(req, res, clientLocale);
    }

    @Put('/out')
    async signOut (@Req() req: IRequest): Promise<void> {
        return this._authService.signOut(req);
    }

    @Get('/getActiveClient')
    async getActiveClient (@Req() req: IRequest, @Res({ passthrough: true }) res: Response, @Cookies('locale') clientLocale: string, @Cookies('__secure_fgp') __secure_fgp: string): Promise<IJWTPayload> {
        return this._authService.getActiveClient(req.activeClientData, __secure_fgp, res, clientLocale);
    }
}