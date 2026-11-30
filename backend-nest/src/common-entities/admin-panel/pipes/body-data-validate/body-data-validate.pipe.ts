import { Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import type { IRequestBody } from '@photographer-project/types';

@Injectable()
export class BodyDataValidatePipe implements PipeTransform {
    transform(requestBody: IRequestBody, metadata: ArgumentMetadata) {
        if ( metadata.type === 'body' ) {

        }

        return requestBody;
    }
}