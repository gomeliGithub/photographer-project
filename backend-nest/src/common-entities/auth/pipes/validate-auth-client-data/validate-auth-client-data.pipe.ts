import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import type { IClientAuthData, IRequestBody } from '@photographer-project/types';

@Injectable()
export class ValidateAuthClientDataPipe implements PipeTransform {
    constructor (private readonly _signOperationType: 'up' | 'in') { }

    transform(requestBody: IRequestBody, metadata: ArgumentMetadata): IRequestBody {
        if ( metadata.type === 'body' ) {
            const authClientData: IClientAuthData | undefined = requestBody.auth?.clientData;

            const errorMessage: string = `Sign ${ this._signOperationType } - invalid sign client data`;
            
            if ( authClientData ) {
                const loginPattern: RegExp = /^[a-zA-Z](.[a-zA-Z0-9_-]*){4,}$/;
                const passwordPattern: RegExp = /(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{6,}/g;
                const emailPattern: RegExp = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

                const { login, password, fullName, email } = authClientData;

                if ( this._signOperationType === 'up' ) {
                    if ( login && password ) {
                        if ( typeof login === 'string' && typeof password === 'string' ) {
                            if ( loginPattern.test(login) ) {
                                if ( !passwordPattern.test(password) ) throw new BadRequestException(errorMessage);

                                if ( fullName && typeof fullName === 'string' ) {
                                    if ( fullName.length >= 3 || fullName.length <= 25 ) throw new BadRequestException(errorMessage);
                                } else throw new BadRequestException(errorMessage);

                                if ( email && typeof email === 'string' ) {
                                    if ( !emailPattern.test(email) ) throw new BadRequestException(errorMessage);
                                } else throw new BadRequestException(errorMessage);
                            } else throw new BadRequestException(errorMessage);
                        } else throw new BadRequestException(errorMessage);
                    } else throw new BadRequestException(errorMessage);
                }
            } else throw new BadRequestException(errorMessage);
        }

        return requestBody;
    }
}