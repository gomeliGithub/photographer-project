import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { Image_photography_type } from '@prisma/client';

@Injectable()
export class ImageDataParamPipe implements PipeTransform {
    transform(paramValue: string | undefined, metadata: ArgumentMetadata): string {
        let validatedParamValue: string | undefined = paramValue;

        if ( metadata.type === 'param' ) {
            const errorMessage: string = 'ImageDataParamPipe - invalid param data';

            const paramName: string | undefined = metadata.data;
            if ( !paramName ) throw new BadRequestException(errorMessage);

            const parsedParamValue: string | undefined = paramValue?.substring(1);
            if ( !parsedParamValue ) throw new BadRequestException(errorMessage);

            if ( paramName === 'imagesType' ) {
                const thumbnailImageTypes: string[] = [ 'home' ];
                for ( const data in Image_photography_type ) thumbnailImageTypes.push(data);

                if ( !thumbnailImageTypes.includes(parsedParamValue) ) throw new BadRequestException(errorMessage);

                validatedParamValue = parsedParamValue;
            }

            if ( paramName === 'compressedImageName' ) validatedParamValue = parsedParamValue;

            if ( paramName === 'targetPage' ) {
                if ( parsedParamValue !== 'home' && parsedParamValue !== 'admin' ) throw new BadRequestException('ImageDataParamPipe - invalid target page');

                validatedParamValue = parsedParamValue;
            }
        }

        return validatedParamValue!;
    }
}