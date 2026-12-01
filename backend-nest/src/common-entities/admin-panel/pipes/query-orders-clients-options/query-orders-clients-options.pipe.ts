import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import { validateNumberOption, validateStatusOption } from '../../utils/validate.util';

import type { IGetClientOrdersRequestOptions, IParsedGetClientOrdersReqOptions } from '@photographer-project/types';

@Injectable()
export class QueryOrdersClientsOptionsPipe implements PipeTransform {
    transform(options: IGetClientOrdersRequestOptions | undefined, metadata: ArgumentMetadata): IParsedGetClientOrdersReqOptions {
        const validatedOptions: IParsedGetClientOrdersReqOptions = {} as IParsedGetClientOrdersReqOptions;

        if ( metadata.type === 'query' ) {
            const errorMessage: string = 'GetClientOrders - invalid query data';

            if ( !options ) throw new BadRequestException(errorMessage);
            const { status, ordersLimit, existsCount } = options;
            if ( status ) validatedOptions.status = validateStatusOption(status, errorMessage);
            if ( ordersLimit ) validatedOptions.ordersLimit = validateNumberOption(ordersLimit, errorMessage);
            if ( existsCount ) validatedOptions.existsCount = validateNumberOption(existsCount, errorMessage);
        }
        
        return validatedOptions;
    }
}