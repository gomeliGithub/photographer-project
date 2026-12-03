import { Body, Controller, Get, Param, Post, Query, Req, Res, StreamableFile, UsePipes } from '@nestjs/common';
import { Image_display_type } from '@prisma/client';

import type { ReadStream } from 'node:fs';
import type { Response } from 'express';

import { ClientService } from './client.service';

import { ClientTypes } from '@/src/decorators/client.types.decorator';
import { Cookies } from '@/src/decorators/cookies.decorator';
import { ImageDataParamPipe } from './pipes/image-data-param/image-data-param.pipe';
import { ImageDataQueryPipe } from './pipes/image-data-query/image-data-query.pipe';
import { ClientLocalePipe } from './pipes/client-locale/client-locale.pipe';
import { ClientOrderPipe } from './pipes/client-order/client-order.pipe';

import type { IGalleryCompressedImagesData, IRequest, IRequestBody, ICompressedImageWithoutRelationFields, IDiscount, IImagePhotographyType } from '@photographer-project/types';

@Controller('/client')
export class ClientController {
    constructor(
        private readonly _clientService: ClientService
    ) { }

    @Get('/getCompressedImagesData/:imagesType')
    public async getCompressedImagesData (@Param('imagesType', ImageDataParamPipe) imagesType: string,
        @Query('imageDisplayType', ImageDataQueryPipe) imageDisplayType: string, @Query('imagesExistsCount', ImageDataQueryPipe) imagesExistsCount: number
    ): Promise<IGalleryCompressedImagesData | ICompressedImageWithoutRelationFields[]> { 
        return this._clientService.getCompressedImagesData(imagesType as 'home' | string, imageDisplayType as Image_display_type, imagesExistsCount);
    }

    @Get('/getDiscountsData')
    public async getDiscountsData (): Promise<IDiscount[]> {
        return this._clientService.getDiscountsData();
    }

    @Get('/downloadOriginalImage/:compressedImageName')
    @ClientTypes('admin', 'member')
    public async downloadOriginalImage (@Param('compressedImageName', ImageDataParamPipe) compressedImageName: string, 
        @Res({ passthrough: true }) res: Response
    ): Promise<StreamableFile> {
        const imageReadStream: ReadStream = await this._clientService.downloadOriginalImage(res, { compressedImageName });
        return new StreamableFile(imageReadStream);
    }

    @Get('/getImagePhotographyTypesData/:targetPage')
    public async getImagePhotographyTypesData (@Param('targetPage', ImageDataParamPipe) targetPage: string): Promise<IImagePhotographyType[][] | IImagePhotographyType[]> {
        return this._clientService.getImagePhotographyTypesData(targetPage as 'home' | 'admin', targetPage === 'home' ? false : true);
    }

    @Post('/changeLocale')
    @UsePipes(ClientLocalePipe)
    public async changeLocale (@Req() req: IRequest, @Body() requestBody: IRequestBody, @Res({ passthrough: true }) res: Response): Promise<string | null> {
        return this._clientService.changeLocale(req, requestBody.auth!.newLocale!, res);
    }

    @Post('/createOrder')
    @UsePipes(ClientOrderPipe)
    public async createOrder (@Req() req: IRequest, @Body() requestBody: IRequestBody, @Res({ passthrough: true }) res: Response, @Cookies('locale') clientLocale: string, @Cookies('__secure_fgp') __secure_fgp: string): Promise<void> {
        return this._clientService.createOrder(req.activeClientData, requestBody.client!, res, clientLocale, __secure_fgp);
    }
}