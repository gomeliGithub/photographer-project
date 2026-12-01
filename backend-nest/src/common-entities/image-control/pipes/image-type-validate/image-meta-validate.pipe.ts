import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { AppService } from '@/src/app.service';

import type { IImageMeta, IRequestBody } from '@photographer-project/types';

@Injectable()
export class ImageMetaValidatePipe implements PipeTransform {
    constructor (private readonly _appService: AppService) {}

    transform (requestBody: IRequestBody | undefined, metadata: ArgumentMetadata): IRequestBody {
        if ( metadata.type === 'body' ) {
            let imageMeta: IImageMeta | null = null;

            try {
                imageMeta = JSON.parse(requestBody?.client?.uploadImageMeta as string);
            
                if ( Object.keys(imageMeta as IImageMeta).some(key => key in [ 'name', 'size', 'type' ]) ) throw new Error('Required keys are missing');

                requestBody!.client!.parsedUploadImageMeta = imageMeta!;
            } catch {
                throw new BadRequestException('ImageTypeValidatePipe - not valid image meta');
            }
        }

        return requestBody!;
    }
}