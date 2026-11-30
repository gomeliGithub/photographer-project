import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class QueryOptionsValidatePipe implements PipeTransform {
    transform(queryParamValue: string | undefined, metadata: ArgumentMetadata): string {
        if ( metadata.type === 'query' ) {
            const errorMessage: string = 'QueryOptionsValidatePipe - invalid original image name';

            const queryParamName: string | undefined = metadata.data;
            if ( !queryParamName ) throw new BadRequestException(errorMessage);

            if ( !queryParamValue ) throw new BadRequestException(errorMessage);

            if ( queryParamName === 'originalName' ) {
                if ( !queryParamValue.trim() ) throw new BadRequestException(errorMessage);
            }
        }

        return queryParamValue!;
    }
}