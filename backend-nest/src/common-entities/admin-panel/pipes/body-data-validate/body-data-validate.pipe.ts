import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { Image_display_type, Image_photography_type } from '@prisma/client';

import type { IAdminPanelRequestBody, IClientRequestBody, IRequestBody } from '@photographer-project/types';
import { validateNumberOption } from '../../utils/validate.util';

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

                this._validatePhotographyType(imagePhotographyType, errorMessage);
                this._validateDisplayType(imageDisplayType, errorMessage);

                if ( imageDescription ) {
                    this._validateTextOption(imageDescription, 20, errorMessage);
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
                        this._validateTextOption(discountContent, 50, errorMessage);
                        this._validateDate(fromDate, errorMessage);
                        this._validateDate(toDate, errorMessage);

                        break; 
                    }
                    case 'changeDiscount': {
                        validateNumberOption(discountId, errorMessage);

                        if ( newDiscountContent ) this._validateTextOption(newDiscountContent, 50, errorMessage);
                        if ( newFromDate ) this._validateDate(newFromDate, errorMessage);
                        if ( newToDate ) this._validateDate(newToDate, errorMessage);

                        break; 
                    } 
                    case 'changeOrderStatus': {
                        this._validateTextOption(clientLogin, null, errorMessage);
                        validateNumberOption(clientOrderId, errorMessage);

                        break; 
                    } 
                    case 'deleteImage': {
                        this._validateTextOption(originalImageName, null, errorMessage);
                        
                        break; 
                    } 
                    case 'changeImageDisplayTarget': {
                        this._validateTextOption(originalImageName, null, errorMessage);

                        const displayTargetsPage: string[] = [ 'home', 'gallery', 'original' ];
                        this._validateTextOption(displayTargetPage, null, errorMessage, !displayTargetsPage.includes(displayTargetPage));

                        break; 
                    } 
                    case 'changeImageData': {
                        this._validateTextOption(originalImageName, null, errorMessage);

                        if ( newImagePhotographyType ) this._validatePhotographyType(newImagePhotographyType, errorMessage);
                        if ( newImageDisplayType ) this._validateDisplayType(newImageDisplayType, errorMessage);
                        if ( newImageDescription ) this._validateTextOption(newImageDescription, 20, errorMessage);

                        break; 
                    }
                    case 'setPhotographyTypeImage': {
                        this._validateTextOption(originalImageName, null, errorMessage);
                        this._validatePhotographyType(imagePhotographyType, errorMessage);

                        break; 
                    }
                    case 'changePhotographyTypeDescription': {
                        this._validatePhotographyType(photographyTypeName, errorMessage);
                        this._validateTextOption(photographyTypeNewDescription, 800, errorMessage);

                        break; 
                    }
                }
            }
        } 

        return requestBody;
    }

    private _validateTextOption (value: string | undefined, maxLetters: number | null, errorMessage: string, extCondition?: boolean): void {
        if ( !value || typeof value !== 'string' || value.length > ( maxLetters ?? 0 ) ) throw new BadRequestException(errorMessage);
        if ( extCondition !== undefined && extCondition ) throw new BadRequestException(errorMessage);
    }

    private _validateDate (value: Date | undefined, errorMessage: string): void {
        if ( !value || Number.isNaN(( new Date(value) ).getTime()) ) throw new BadRequestException(errorMessage);
    }

    private _validatePhotographyType (value: string | undefined, errorMessage: string): void {
        if ( !value || typeof value !== 'string' || !( value in Image_photography_type ) ) throw new BadRequestException(errorMessage);
    }

    private _validateDisplayType (value: string | undefined, errorMessage: string): void {
        if ( !value || typeof value !== 'string' || !( value in Image_display_type ) ) throw new BadRequestException(errorMessage);
    }
}