import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { validateNumberOption } from '../../utils/validate.util';

@Injectable()
export class QueryOneParamValidatePipe implements PipeTransform {
    transform(queryParamValue: string | undefined, metadata: ArgumentMetadata): string | number {
        let validatedQueryParamValue: string | number | undefined = undefined;

        if ( metadata.type === 'query' ) {
            let errorMessage: string = 'QueryOneParamValidatePipe - invalid original image name';

            const queryParamName: string | undefined = metadata.data;
            if ( !queryParamName ) throw new BadRequestException(errorMessage);

            if ( !queryParamValue ) throw new BadRequestException(errorMessage);
            if ( queryParamName === 'originalName' ) validatedQueryParamValue = queryParamValue.trim();
            if ( queryParamName === 'discountId' ) {
                errorMessage = 'QueryOneParamValidatePipe - invalid discount id';

                validatedQueryParamValue = validateNumberOption(queryParamValue, errorMessage);
            }
        }

        return validatedQueryParamValue!;
    }
}