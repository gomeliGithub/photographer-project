import { Controller, Get, Req, Post, Body, Put, Query, Delete, StreamableFile, UsePipes } from '@nestjs/common';

import { AdminPanelService } from './services/admin-panel/admin-panel.service';
import { RabbitMQRecoveryService } from '@/src/common-entities/rabbitmq/services/rabbitmq.recovery.service';

import { ClientTypes } from '@/src/decorators/client.types.decorator';
import { Cookies } from '@/src/decorators/cookies.decorator';

import { QueryOneParamValidatePipe } from './pipes/query-one-param-validate/query-one-param-validate.pipe';
import { ImageMetaValidatePipe } from '@/src/common-entities/image-control/pipes/image-type-validate/image-meta-validate.pipe';
import { BodyDataValidatePipe } from './pipes/body-data-validate/body-data-validate.pipe';
import { QueryCompressedImageOptionsPipe } from './pipes/query-compressed-image-options/query-compressed-image-options.pipe';
import { QueryClientOrdersOptionsPipe } from './pipes/query-client-orders-options/query-client-orders-options.pipe';
import { QueryOrdersClientsOptionsPipe } from './pipes/query-orders-clients-options/query-orders-clients-options.pipe';

import type {
    IClientOrdersData, IFullCompressedImageData, IOrdersClientsData, IRequest, IRequestBody, IDiscount,
    IGetClientOrdersOptions,
    IParsedGetClientOrdersReqOptions,
    IParsedGetFullCIListReqOptions
} from '@photographer-project/types';

@Controller('/admin-panel')
export class AdminPanelController {
    constructor(
        private readonly _adminPanelService: AdminPanelService,
        private readonly _rabbitMQRecoveryService: RabbitMQRecoveryService
    ) { }

    @Get('/checkAccess')
    public async checkAccess (): Promise<boolean> {
        return this._adminPanelService.checkAccess();
    }

    @Get('/getImageThumbnail')
    @ClientTypes('admin')
    public async getImageThumbnail (@Query('originalName', QueryOneParamValidatePipe) originalName: string): Promise<StreamableFile> {
        return new StreamableFile(await this._adminPanelService.getImageThumbnail(originalName));
    }

    @Post('/uploadImage')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('client'), ImageMetaValidatePipe)
    public async uploadImage (@Req() req: IRequest, @Body() requestBody: IRequestBody, @Cookies('__secure_fgp') __secure_fgp: string): Promise<string | { currentAdminId: number, currentAdminLogin: string }> {
        return this._adminPanelService.uploadImage(req.activeClientData, requestBody, __secure_fgp);
    }

    @Get('/getFullCompressedImagesList')
    @ClientTypes('admin')
    @UsePipes(QueryCompressedImageOptionsPipe)
    public async getFullCompressedImagesList (@Req() req: IRequest, @Query() options: IParsedGetFullCIListReqOptions): Promise<IFullCompressedImageData> {
        const { imagesExistsCount, imagesLimit, dateFrom, dateUntil, sortBy, photographyTypes, displayTypes } = options;
        return this._adminPanelService.getFullCompressedImagesList(req.activeClientData!, {
            imagesLimit, 
            imagesExistsCount,
            photographyTypes, 
            displayTypes,
            dateFrom,
            dateUntil,
            sortBy
        });
    }

    @Get('/getClientOrders')
    @ClientTypes('admin')
    @UsePipes(QueryClientOrdersOptionsPipe)
    public async getClientOrders (@Query() options: IGetClientOrdersOptions): Promise<IClientOrdersData> {
        const { memberLogin, fromDate, untilDate, status, ordersLimit, existsCount } = options;
        return this._adminPanelService.getClientOrdersData({
            memberLogin,
            fromDate,
            untilDate,
            status,
            ordersLimit,
            existsCount
        });

        // unixDate.getTime() === getParams.dateFrom.getTime() ? undefined : getParams.dateFrom.toUTCString()
    }

    @Get('/getOrdersClientsData')
    @ClientTypes('admin')
    @UsePipes(QueryOrdersClientsOptionsPipe)
    public async getOrdersClientsData (@Query() options: IParsedGetClientOrdersReqOptions): Promise<IOrdersClientsData> {
        const { status, ordersLimit, existsCount } = options;
        return this._adminPanelService.getOrdersClientsData({
            status,
            ordersLimit,
            existsCount
        });
    }

    @Get('/getDiscountsData')
    @ClientTypes('admin')
    public async getDiscountsData (): Promise<IDiscount[]> {
        return this._adminPanelService.getDiscountsData(false);
    }

    @Post('/createDiscount')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'createDiscount'))
    public async createDiscount (@Body() requestBody: IRequestBody): Promise<string> {
        return this._adminPanelService.createDiscount(requestBody.adminPanel!);
    }

    @Put('/changeDiscountData')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'changeDiscount'))
    public async changeDiscountData (@Body() requestBody: IRequestBody): Promise<void> {
        return this._adminPanelService.changeDiscountData(requestBody.adminPanel!);
    }

    @Delete('/deleteDiscount')
    @ClientTypes('admin')
    public async deleteDiscount (@Query('discountId', QueryOneParamValidatePipe) discountId: number): Promise<void> {
        return this._adminPanelService.deleteDiscount(discountId);
    }

    @Put('/changeClientOrderStatus')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'changeOrderStatus'))
    public async changeClientOrderStatus (@Body() requestBody: IRequestBody): Promise<void> {
        return this._adminPanelService.changeClientOrderStatus(requestBody.adminPanel!);
    }

    @Post('/deleteImage')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'deleteImage'))
    public async deleteImage (@Req() req: IRequest, @Body() requestBody: IRequestBody): Promise<string> {
        return this._adminPanelService.deleteImage(req.activeClientData!.id!, requestBody.adminPanel!.originalImageName);
    } 
    
    @Post('/changeImageDisplayTarget')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'changeImageDisplayTarget'))
    public async changeImageDisplayTarget (@Req() req: IRequest, @Body() requestBody: IRequestBody): Promise<string> {
        return this._adminPanelService.changeImageDisplayTarget(req.activeClientData!, requestBody.adminPanel!);
    }

    @Put('/changeImageData')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'changeImageData'))
    public async changeImageData (@Req() req: IRequest, @Body() requestBody: IRequestBody): Promise<string> {
        return this._adminPanelService.changeImageData(req.activeClientData!, requestBody.adminPanel!);
    }

    @Post('/setPhotographyTypeImage')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'setPhotographyTypeImage'))
    public async setPhotographyTypeImage (@Req() req: IRequest, @Body() requestBody: IRequestBody): Promise<string> {
        return this._adminPanelService.setPhotographyTypeImage(req.activeClientData!, requestBody.adminPanel!);
    }

    @Post('/changePhotographyTypeDescription')
    @ClientTypes('admin')
    @UsePipes(new BodyDataValidatePipe('adminPanel', 'changePhotographyTypeDescription'))
    public async changePhotographyTypeDescription (@Body() requestBody: IRequestBody): Promise<void> {
        return this._adminPanelService.changePhotographyTypeDescription(requestBody.adminPanel!);
    }

    @Post('/rabbitmq/retry-dlq')
    @ClientTypes('admin')
    public async requeueEmailDlq (): Promise<number> {
        return this._rabbitMQRecoveryService.requeueEmailDlq();
    }
}