import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import type { IRequestBody } from '@photographer-project/types';

@Injectable()
export class ClientLocalePipe implements PipeTransform {
    transform(requestBody: IRequestBody, metadata: ArgumentMetadata) {
        if ( metadata.type === 'body' ) {
            const errorMessage: string = 'ChangeLocale - invalid new locale';

            const newLocale: string | undefined = requestBody.auth?.newLocale;
            if ( !newLocale || typeof newLocale !== 'string' ) throw new BadRequestException(errorMessage);

            const locales: string[] = [ 'ru', 'en' ];
            if ( !locales.includes(newLocale) ) throw new BadRequestException(errorMessage);
        }

        return requestBody;
    }
}