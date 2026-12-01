import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import type { ArgumentMetadata } from '@nestjs/common';
import { Image_display_type, Image_photography_type } from '@prisma/client';

import { validateDateOption, validateNumberOption } from '../../utils/validate.util';

import { SortBy_Types } from '@photographer-project/types';
import type { IParsedGetFullCIListReqOptions, IGetFullCompressedImagesListRequestOptions } from '@photographer-project/types';

@Injectable()
export class QueryCompressedImageOptionsPipe implements PipeTransform {
    transform(options: IGetFullCompressedImagesListRequestOptions | undefined, metadata: ArgumentMetadata): IParsedGetFullCIListReqOptions {
        const validatedOptions: IParsedGetFullCIListReqOptions = {} as IParsedGetFullCIListReqOptions;

        if ( metadata.type === 'query' ) {
            const errorMessage: string = 'QueryCompressedImageOptionsPipe - invalid query data';

            if ( !options ) throw new BadRequestException(errorMessage);
            const { imagesExistsCount, imagesLimit, dateFrom, dateUntil, sortBy, photographyTypes, displayTypes } = options;

            if ( imagesExistsCount ) validatedOptions.imagesExistsCount = validateNumberOption(imagesExistsCount, errorMessage);
            if ( imagesLimit ) validatedOptions.imagesLimit = validateNumberOption(imagesLimit, errorMessage);
            if ( dateFrom ) validatedOptions.dateFrom = validateDateOption(dateFrom, errorMessage);
            if ( dateUntil ) validatedOptions.dateUntil = validateDateOption(dateUntil, errorMessage);
            if ( sortBy ) {
                if ( sortBy in SortBy_Types ) validatedOptions.sortBy = sortBy as SortBy_Types;
                else throw new BadRequestException(errorMessage);
            }
            if ( photographyTypes ) validatedOptions.photographyTypes = this._validateJSONOption(photographyTypes, 'photographyType', errorMessage);
            if ( displayTypes ) validatedOptions.displayTypes = this._validateJSONOption(displayTypes, 'displayType', errorMessage);
        }

        return validatedOptions;
    }

    private _validateJSONOption (value: string, optionType: 'photographyType' | 'displayType', errorMessage: string): string | string[] {
        let parsedOption: string | string[] = value;
        if ( !( parsedOption in ( optionType === 'photographyType' ? Image_photography_type : Image_display_type ) ) ) {
            try { 
                parsedOption = <string[]>JSON.parse(parsedOption);
                if ( !parsedOption.every(data => data in (optionType === 'photographyType' ? Image_photography_type : Image_display_type )) ) throw new BadRequestException(errorMessage);
            } catch {
                throw new BadRequestException(errorMessage);
            }
        }

        return parsedOption;
    }
}