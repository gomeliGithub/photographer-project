import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { AuthModule } from '@/src/common-entities/auth/auth.module';

import { AppService } from '@/src/app.service';
import { AuthService } from '@/src/common-entities/auth/services/auth/auth.service';

import type { IImageMeta, IRequest, IRequestBody } from '@photographer-project/types';

@Injectable()
export class ImageMetaValidatePipe implements PipeTransform {
    constructor (private readonly _appService: AppService) {}

    async transform (req: IRequest, metadata: ArgumentMetadata) {
        if ( metadata.type === 'custom' ) {
            const signServiceRef: AuthService = await this._appService.getServiceRef(AuthModule, AuthService);
            const { login: activeAdminLogin } = await signServiceRef.getActiveClient(req);

            let imageMeta: IImageMeta | null = null;

            try {
                imageMeta = JSON.parse(req.body?.client?.uploadImageMeta as string);
            
                if ( Object.keys(imageMeta as IImageMeta).some(key => key in [ 'name', 'size', 'type' ]) ) throw new Error('Required keys are missing');

                ( req.body as IRequestBody ).client!.parsedUploadImageMeta = imageMeta!;
            } catch {
                throw new BadRequestException(`"ImageTypeValidatePipe - not valid image meta, login --- ${ activeAdminLogin as string }"`);
            }
        }

        return req;
    }
}