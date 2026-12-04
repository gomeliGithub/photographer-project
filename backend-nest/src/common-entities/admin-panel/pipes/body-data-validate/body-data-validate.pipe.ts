import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';

import type { IAdminPanelRequestBody, IClientRequestBody, IRequestBody } from '@photographer-project/types';
import { validateDisplayType, validateNumberOption, validatePhotographyType, validateTextOption } from '../../utils/validate.util';

@Injectable()
export class BodyDataValidatePipe implements PipeTransform {
    constructor (
        private readonly _bodyDataType: 'client' | 'adminPanel', 
        private readonly _operationType?: 'createDiscount' | 'changeDiscount' | 'changeOrderStatus' | 'deleteImage' 
        | 'changeImageDisplayTarget' | 'changeImageData' | 'setPhotographyTypeImage' | 'changePhotographyTypeDescription'
    ) {}

    transform(requestBody: IRequestBody | undefined, metadata: ArgumentMetadata) {
        if ( metadata.type === 'body' ) {
            if ( this._bodyDataType === 'client' && !this._operationType ) {
                const errorMessage: string = 'BodyDataValidatePipe - invalid request body data';

                const clientData: IClientRequestBody | undefined = requestBody?.client;
                if ( !clientData ) throw new BadRequestException(errorMessage);
                const { _id, imagePhotographyType, imageDisplayType, imageDescription } = clientData;

                if ( !_id || !Number.isInteger(_id) ) throw new BadRequestException(errorMessage);

                validatePhotographyType(imagePhotographyType, errorMessage);
                validateDisplayType(imageDisplayType, errorMessage);

                if ( imageDescription ) {
                    validateTextOption(imageDescription, 20, errorMessage);
                }
            }

            if ( this._bodyDataType === 'adminPanel' && this._operationType ) {
                let errorMessage: string = 'BodyDataValidatePipe - invalid request body data';

                const adminPanelData: IAdminPanelRequestBody | undefined = requestBody?.adminPanel;
                if ( !adminPanelData ) throw new BadRequestException(errorMessage);
                const { discountContent, fromDate, toDate, discountId, newDiscountContent, newFromDate, newToDate, 
                    clientOrderId, clientLogin, originalImageName, displayTargetPage, 
                    newImagePhotographyType, newImageDescription, newImageDisplayType,
                    imagePhotographyType, photographyTypeName, photographyTypeNewDescription
                } = adminPanelData;

                errorMessage = `BodyDataValidatePipe (${ this._operationType }) - invalid request body data`;

                switch ( this._operationType ) {
                    case 'createDiscount': {
                        validateTextOption(discountContent, 50, errorMessage);
                        this._validateDate(fromDate, errorMessage);
                        this._validateDate(toDate, errorMessage);

                        break; 
                    }
                    case 'changeDiscount': {
                        validateNumberOption(discountId, errorMessage);

                        if ( newDiscountContent ) validateTextOption(newDiscountContent, 50, errorMessage);
                        if ( newFromDate ) this._validateDate(newFromDate, errorMessage);
                        if ( newToDate ) this._validateDate(newToDate, errorMessage);

                        break; 
                    } 
                    case 'changeOrderStatus': {
                        validateTextOption(clientLogin, null, errorMessage);
                        validateNumberOption(clientOrderId, errorMessage);

                        break; 
                    } 
                    case 'deleteImage': {
                        validateTextOption(originalImageName, null, errorMessage);
                        
                        break; 
                    } 
                    case 'changeImageDisplayTarget': {
                        validateTextOption(originalImageName, null, errorMessage);

                        const displayTargetsPage: string[] = [ 'home', 'gallery', 'original' ];
                        validateTextOption(displayTargetPage, null, errorMessage, !displayTargetsPage.includes(displayTargetPage));

                        break; 
                    } 
                    case 'changeImageData': {
                        validateTextOption(originalImageName, null, errorMessage);

                        if ( newImagePhotographyType ) validatePhotographyType(newImagePhotographyType, errorMessage);
                        if ( newImageDisplayType ) validateDisplayType(newImageDisplayType, errorMessage);
                        if ( newImageDescription ) validateTextOption(newImageDescription, 20, errorMessage);

                        break; 
                    }
                    case 'setPhotographyTypeImage': {
                        validateTextOption(originalImageName, null, errorMessage);
                        validatePhotographyType(imagePhotographyType, errorMessage);

                        break; 
                    }
                    case 'changePhotographyTypeDescription': {
                        validatePhotographyType(photographyTypeName, errorMessage);
                        validateTextOption(photographyTypeNewDescription, 800, errorMessage);

                        break; 
                    }
                }
            }
        } 

        return requestBody;
    }

    private _validateDate (value: Date | undefined, errorMessage: string): void {
        if ( !value || Number.isNaN(( new Date(value) ).getTime()) ) throw new BadRequestException(errorMessage);
    }
}