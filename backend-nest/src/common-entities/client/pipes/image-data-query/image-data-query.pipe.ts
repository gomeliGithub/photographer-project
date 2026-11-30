import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { Image_display_type } from '@prisma/client';

@Injectable()
export class ImageDataQueryPipe implements PipeTransform {
    transform(queryParamValue: string, metadata: ArgumentMetadata): string | number {
        let validatedQueryParamValue: string | number = queryParamValue;

        if ( metadata.type === 'query' ) {
            const errorMessage: string = 'ImageDataQueryPipe - invalid query param data';

            const queryParamName: string | undefined = metadata.data;
            if ( !queryParamName ) throw new BadRequestException(errorMessage);

            if ( queryParamName === 'imageDisplayType' ) {
                if ( !( queryParamValue in Image_display_type ) ) throw new BadRequestException(errorMessage);
            }

            if ( queryParamName === 'imagesExistsCount' ) {
                const queryParamValueInt: number = parseInt(queryParamValue, 10);
                if ( Number.isNaN(queryParamValueInt) ) throw new BadRequestException(errorMessage);

                validatedQueryParamValue = queryParamValueInt;
            }

        }

        return validatedQueryParamValue;
    }
}