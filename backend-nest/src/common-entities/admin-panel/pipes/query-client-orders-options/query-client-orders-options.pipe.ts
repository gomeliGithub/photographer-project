import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { validateDateOption, validateNumberOption, validateStatusOption } from '../../utils/validate.util';

import type { IGetClientOrdersOptions, IGetClientOrdersRequestOptions } from '@photographer-project/types';

@Injectable()
export class QueryClientOrdersOptionsPipe implements PipeTransform {
    transform(options: IGetClientOrdersRequestOptions | undefined, metadata: ArgumentMetadata): IGetClientOrdersOptions {
        const validatedOptions: IGetClientOrdersOptions = {} as IGetClientOrdersOptions;

        if ( metadata.type === 'query' ) {
            const errorMessage: string = 'QueryClientOrdersOptionsPipe - invalid query data';

            if ( !options ) throw new BadRequestException(errorMessage);
            const { memberLogin, fromDate, untilDate, status, ordersLimit, existsCount } = options;

            if ( memberLogin ) validatedOptions.memberLogin = memberLogin.trim();
            if ( fromDate ) validatedOptions.fromDate = validateDateOption(fromDate, errorMessage);
            if ( untilDate ) validatedOptions.untilDate = validateDateOption(untilDate, errorMessage);
            if ( status ) validatedOptions.status = validateStatusOption(status, errorMessage);
            if ( ordersLimit ) validatedOptions.ordersLimit = validateNumberOption(ordersLimit, errorMessage);
            if ( existsCount ) validatedOptions.existsCount = validateNumberOption(existsCount, errorMessage);
        }

        return validatedOptions;
    }
}