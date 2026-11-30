import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { Client_order_type, Image_photography_type } from '@prisma/client';

import type { IClientRequestBody, IRequestBody } from '@photographer-project/types';

@Injectable()
export class ClientOrderPipe implements PipeTransform {
    transform(requestBody: IRequestBody | undefined, metadata: ArgumentMetadata): IRequestBody {
        if ( metadata.type === 'body' ) {
            const errorMessage: string = 'ClientOrderPipe - invalid request body data';

            const clientOrderData: IClientRequestBody | undefined = requestBody?.client;
            if ( !clientOrderData ) throw new BadRequestException(errorMessage);

            const { imagePhotographyType, orderType, clientPhoneNumber, comment } = clientOrderData;
            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if ( !imagePhotographyType || !orderType || !clientPhoneNumber ) throw new BadRequestException(errorMessage);
            if ( typeof imagePhotographyType !== 'string' || typeof orderType !== 'string' || typeof clientPhoneNumber !== 'string' ) throw new BadRequestException(errorMessage);
            if ( !( imagePhotographyType in Image_photography_type ) || !( orderType in Client_order_type ) ) throw new BadRequestException(errorMessage);

            const phoneNumberPattern: RegExp = /(?:\+|\d)[\d\-\(\) ]{9,}\d/g;
            if ( !phoneNumberPattern.test(clientPhoneNumber) ) throw new BadRequestException(errorMessage);

            if ( comment ) {
                if ( typeof comment !== 'string' ) throw new BadRequestException(errorMessage);

                if ( comment.length > 30 ) throw new BadRequestException(errorMessage);
            }
        }

        return requestBody!;
    }
}