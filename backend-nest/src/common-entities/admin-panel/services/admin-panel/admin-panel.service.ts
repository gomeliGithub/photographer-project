import { BadRequestException, ConflictException, Injectable, InternalServerErrorException, OnModuleInit } from '@nestjs/common';

import { Image_display_type, Image_photography_type, Prisma } from '@prisma/client';

import { readdir, rename, unlink, copyFile } from 'node:fs/promises';
import type { ReadStream } from 'node:fs';
import { join, basename, extname } from 'node:path';

import { ImageControlModule } from '@/src/common-entities/image-control/image-control.module';
import { AuthModule } from '@/src/common-entities/auth/auth.module';
import { ClientModule } from '@/src/common-entities/client/client.module';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';
import { AuthService } from '@/src/common-entities/auth/services/auth/auth.service';
import { ImageControlService } from '@/src/common-entities/image-control/image-control.service';
import { ClientService } from '@/src/common-entities/client/client.service';

import type { 
    IAdminPanelRequestBody, IClientOrdersData, IFullCompressedImageData, IOrdersClientsData, 
    IRequestBody, IImageMeta, IClientOrderWithoutRelationFields,
    ICompressedImageWithoutRelationFields, IDiscount, IImagePhotographyType, IMember,
    IMemberWithClientOrdersCount, IGetClientOrdersOptions, IParsedGetFullCIListReqOptions,
    IClientOrdersInfoData, IJWTPayload
} from '@photographer-project/types';

@Injectable()
export class AdminPanelService implements OnModuleInit {
    public staticCompressedImagesDirPath: string;

    constructor (
        private readonly _prisma: PrismaService,

        private readonly _appService: AppService
    ) {
        this.staticCompressedImagesDirPath = join(this._appService.staticFilesDirPath, 'images_thumbnail');
    }

    async onModuleInit (): Promise<void> {
        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        await imageControlServiceRef.createImageDirs();
    }

    /**
        * Check access for admin request.
        * 
        * @returns Result of checking access.
    */
    public async checkAccess (__secure_fgp?: string): Promise<boolean> {
        return true;
    }

    /**
        * Get original image thumbnail from file system.
        * 
        * @param   originalName Name of original image.
        * 
        * @returns Image thumbnail buffer.
    */
    public async getImageThumbnail (originalName: string): Promise<ReadStream> {
        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        return imageControlServiceRef.getImageThumbnail(originalName);
    }

    // @param   req Currently request object.
    /**
        * Upload new image to file system and database.
        * 
        * @param   validatedClientPayload Currently active client data from JWT.
        * @param   requestBody Currently request body object.
        * @param   __secure_fgp `__secure_fgp` cookie from currently request object.
        * 
        * @returns Result of start upload.
    */
    public async uploadImage (validatedClientPayload: IJWTPayload | undefined, requestBody: IRequestBody, __secure_fgp: string): Promise<string | { currentAdminId: number, currentAdminLogin: string }> { // (req: IRequest,
        const authServiceRef: AuthService = await this._appService.getServiceRef(AuthModule, AuthService);
        const { id: activeAdminId, login: activeAdminLogin } = await authServiceRef.getActiveClient(validatedClientPayload, __secure_fgp); // validatedClientPayload

        const imageMeta: IImageMeta = requestBody.client!.parsedUploadImageMeta;

        const newOriginalImagePath: string = join(this._appService.clientOriginalImagesDir, imageMeta.name!);
        const validateRequestResult: 'PREVIOUSUPLOADIMAGEPROCESSISACTIVE' | 'NOTSUPPORTEDFORMAT' | 'PENDING' | 'FILEEXISTS' | 'MAXCOUNT' 
        | 'MAXSIZE' | 'MAXNAMELENGTH' | null = await this._validateUploadImageRequest(
            newOriginalImagePath, 
            this._appService.clientOriginalImagesDir,
            imageMeta
        );

        if ( validateRequestResult ) return validateRequestResult;

        return {
            currentAdminId: activeAdminId!,
            currentAdminLogin: activeAdminLogin!
        };
    }

    /**
        * Check new image upload possibility.
        * 
        * @param   newOriginalImagePath New original image path.
        * @param   originalImagesDirClientPath Compressed images dir path.
        * @param   imageMeta New image meta data.
     
        * @returns Result of validate.
    */
    private async _validateUploadImageRequest (
        newOriginalImagePath: string, 
        originalImagesDirClientPath: string, 
        imageMeta: IImageMeta
    ): Promise<'NOTSUPPORTEDFORMAT' | 'PENDING' | 'FILEEXISTS' | 'MAXCOUNT' | 'MAXSIZE' | 'MAXNAMELENGTH' | null> {
        if ( !this._appService.supportedImageFileTypes.includes(imageMeta.type!) ) return 'NOTSUPPORTEDFORMAT';

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        if ( await imageControlServiceRef.checkFileExists(newOriginalImagePath) ) return 'FILEEXISTS';
    
        const uploadedFilesCount: number = ( await readdir(originalImagesDirClientPath) ).length;
        const TWENTY_MEGABYTES: number = 20000000;
    
        if ( uploadedFilesCount >= 100 ) return 'MAXCOUNT';
        else if ( imageMeta.size! > TWENTY_MEGABYTES ) return 'MAXSIZE';
        else if ( ( imageMeta.name! ).length < 4 ) return 'MAXNAMELENGTH';

        return null;
    }

    /**
        * Get compressed images data from database.
        * 
        * @param   activeAdminData Admin data from currently request object.
        * @param   options Sort options.
        * 
        * @returns Sorted compressed images data object.
    */
    public async getFullCompressedImagesList (activeAdminData: IJWTPayload, options: IParsedGetFullCIListReqOptions): Promise<IFullCompressedImageData> {
        const { photographyTypes, displayTypes, dateFrom, dateUntil, sortBy } = options;
        let { imagesExistsCount, imagesLimit } = options;

        imagesExistsCount ??= 0;
        imagesLimit ??= 5;

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        const compressedImagesData: ICompressedImageWithoutRelationFields[] = await imageControlServiceRef.getCompressedImages({
            adminData: activeAdminData,
            find: {
                selectFields: {
                    originalName: true,
                    originalSize: true,
                    name: true,
                    photographyType: true,
                    displayType: true,
                    description: true,
                    uploadDate: true,
                    displayedOnHomePage: true,
                    displayedOnGalleryPage: true
                },
                photographyTypes: photographyTypes ? !Array.isArray(photographyTypes) ? [photographyTypes] as Image_photography_type[] : photographyTypes as Image_photography_type[] : undefined,
                displayTypes: displayTypes ? !Array.isArray(displayTypes) ? [displayTypes] as Image_display_type[] : displayTypes as Image_display_type[] : undefined,
            },
            imagesLimit,
            imagesExistsCount,
            dateFrom,
            dateUntil,
            sortBy
        });

        const commonCompressedImagesCount: number = await this._prisma.compressedImage.count({
            where: {
                photographyType: photographyTypes ? {
                    in: photographyTypes as Image_photography_type[]
                } : undefined,
                displayType: displayTypes ? {
                    in: displayTypes as Image_display_type[]
                } : undefined,
                uploadDate: dateFrom && dateUntil ? {
                    gte: dateFrom,
                    lte: dateUntil
                } : undefined
            }
        });
            

        const imagesData: IFullCompressedImageData = {
            imagesList: compressedImagesData, 
            count: compressedImagesData.length,
            additionalImagesIsExists: commonCompressedImagesCount > imagesExistsCount + compressedImagesData.length && commonCompressedImagesCount > imagesLimit
        }

        return imagesData;
    }

    /**
        * Get client orders data from database.
        * 
        * @param   options Sort options.
        * 
        * @returns Sorted client orders object.
    */
    public async getClientOrdersData (options: IGetClientOrdersOptions): Promise<IClientOrdersData> {
        const { memberLogin, status, fromDate, untilDate, ordersLimit, existsCount } = this._setGetClientOrdersDefaultOptions(options);

        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        const existingClientData: IMemberWithClientOrdersCount | null = ( await clientServiceRef.getClientsData('member', memberLogin, {
            orders: {
                include: true,
                includeCount: true,
                whereStatus: status
            }
        }) as IMemberWithClientOrdersCount | null );

        const clientOrdersFindManyArgs: Prisma.ClientOrderFindManyArgs = {
            select: {
                id: true,
                photographyType: true,
                type: true,
                phoneNumber: true,
                comment: true,
                createdDate: true,
                status: true
            },
            where: {
                status,
                createdDate: {
                    gte: fromDate,
                    lte: untilDate
                }
            },
            take: ordersLimit,
            skip: existsCount
        };

        let clientOrdersData: IClientOrdersData | null = null;

        let ordersData: IClientOrderWithoutRelationFields[] | undefined = undefined;
        let commonOrdersCount: number | null = null;

        if ( existingClientData ) {
            ordersData = existingClientData.clientOrders;

            commonOrdersCount = existingClientData._count!.clientOrders;
            delete existingClientData._count;
        } else {
            clientOrdersFindManyArgs.where!['memberId'] = { equals: null }

            ordersData = await this._prisma.clientOrder.findMany(clientOrdersFindManyArgs);
            commonOrdersCount = await this._prisma.clientOrder.count({
                where: {
                    status: options.status,
                    memberId: { equals: null }
                }
            });
        }

        clientOrdersData = {
            orders: ordersData as IClientOrderWithoutRelationFields[],
            additionalOrdersExists: commonOrdersCount > existsCount + ordersData!.length && commonOrdersCount > ordersLimit,
        }

        return clientOrdersData;
    }

    /**
        * Get orders clients data from database.
        * 
        * @param   options Sort options.
        * 
        * @returns Sorted orders clients object.
    */
    public async getOrdersClientsData (options: IGetClientOrdersOptions): Promise<IOrdersClientsData> {
        const { status, existsCount, ordersLimit } = this._setGetClientOrdersDefaultOptions(options);
                
        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        const clientOrdersInfoDataArr: IClientOrdersInfoData[] = await clientServiceRef.getClientOrdersInfo(null, {
            status,
            existsCount,
            ordersLimit
        });

        const commonOrdersClientsCount: number = await this._prisma.member.count();
        const clientOrdersInfoDataArrCount: number = existsCount === 0 ? clientOrdersInfoDataArr.length - 1 : clientOrdersInfoDataArr.length;

        const ordersClientsData: IOrdersClientsData = {
            clients: clientOrdersInfoDataArr.map(ordersClientData => ordersClientData.login),
            commonOrdersCount: commonOrdersClientsCount,
            additionalOrdersClientsExists: commonOrdersClientsCount > existsCount + clientOrdersInfoDataArrCount 
            && commonOrdersClientsCount > ordersLimit
        }

        return ordersClientsData;
    }

    /**
        * Set client orders sort options to default.
        * 
        * @param   options Sort options.
        * 
        * @returns Default client orders options.
    */
    private _setGetClientOrdersDefaultOptions (options: IGetClientOrdersOptions): 
        Required<Omit<IGetClientOrdersOptions, 'memberLogin'>> & Partial<Pick<IGetClientOrdersOptions, 'memberLogin'>>
    {
        if ( !options.status ) options.status = 'new';
        if ( !options.fromDate ) options.fromDate = undefined;
        if ( !options.untilDate ) options.untilDate = new Date();
        if ( !options.existsCount ) options.existsCount = 0;
        if ( !options.ordersLimit ) options.ordersLimit = 2;

        return options as Required<Omit<IGetClientOrdersOptions, 'memberLogin'>> & Partial<Pick<IGetClientOrdersOptions, 'memberLogin'>>;
    }

    /**
        * Get discounts data from database.
        * 
        * @param   forClient Set `true` for return data for client.
        * 
        * @returns Discounts data array.
    */
    public async getDiscountsData (forClient = true): Promise<IDiscount[]> {
        const discountFindManyArgs: Prisma.DiscountFindManyArgs = { };
        const dateNow: Date = new Date();

        if ( forClient ) {
            discountFindManyArgs.select = {
                id: true,
                content: true
            };

            discountFindManyArgs.where = {
                expirationFromDate: { lte: dateNow },
                expirationToDate: { gte: dateNow }
            };
        }

        const discountsData: IDiscount[] = await this._prisma.discount.findMany(discountFindManyArgs);

        return discountsData;
    }

    /**
        * Create discount instance and add to database.
        * 
        * @param   adminPanelData Currently request body admin panel data object.
        * 
        * @returns Success string.
    */
    public async createDiscount (adminPanelData: IAdminPanelRequestBody): Promise<string> {
        const commonDiscountsCount: number = await this._prisma.discount.count();
        if ( commonDiscountsCount >= 3 ) return 'MAXCOUNT'; 

        const { discountContent, fromDate, toDate } = adminPanelData;

        const dateNow: number = Date.now();
        const discountData: IDiscount | null = await this._prisma.discount.findUnique({ where: { id: dateNow }});
        if ( discountData ) throw new BadRequestException('CreateDiscount - discount instance is exists');

        await this._prisma.discount.create({
            data: {
                id: dateNow,
                content: discountContent!,
                expirationFromDate: fromDate!,
                expirationToDate: toDate!
            }
        });

        return 'SUCCESS';
    }

    /**
        * Change discount data stored in database and save it.
        * 
        * @param adminPanelData Currently request body admin panel data object.
    */
    public async changeDiscountData (adminPanelData: IAdminPanelRequestBody): Promise<void> {
        const { newDiscountContent, newFromDate, newToDate, discountId } = adminPanelData;

        const discountData: IDiscount | null = await this._prisma.discount.findUnique({ where: { id: discountId! }});
        if ( !discountData ) throw new BadRequestException('ChangeDiscountData - discount instance does not exists');

        let discountUpdateArgs: Prisma.DiscountUpdateArgs | null = null;

        if ( !!newDiscountContent || !!newFromDate || !!newToDate ) {
            discountUpdateArgs = {
                data: { },
                where: { id: discountData.id }
            }

            if ( newDiscountContent ) discountUpdateArgs.data.content = newDiscountContent;
            if ( newFromDate && newToDate ) {
                discountUpdateArgs.data.expirationFromDate = newFromDate;
                discountUpdateArgs.data.expirationToDate = newToDate;
            }

            await this._prisma.discount.update(discountUpdateArgs);
        }
    }

    /**
        * Delete discount data from database.
        * 
        * @param discountId Value of id field of discount record stored in database.
    */
    public async deleteDiscount (discountId: number): Promise<void> {
        const discountData: IDiscount | null = await this._prisma.discount.findUnique({ where: { id: discountId } });
        if ( !discountData ) throw new BadRequestException('DeleteDiscount - discount instance does not exists');

        await this._prisma.discount.delete({ where: { id: discountData.id } });
    }

    /**
        * Change status of client order stored in database and save it.
        * 
        * @param adminPanelData Currently request body admin panel data object.
    */
    public async changeClientOrderStatus (adminPanelData: IAdminPanelRequestBody): Promise<void> {
        const { clientOrderId, clientLogin } = adminPanelData;

        const clientOrderData: IClientOrderWithoutRelationFields | null = await this._prisma.clientOrder.findUnique({ where: { id: clientOrderId! } });
        if ( !clientOrderData ) throw new BadRequestException('ChangeClientOrderStatus - client order instance does not exists');

        const clientServiceRef: ClientService = await this._appService.getServiceRef(ClientModule, ClientService);
        const clientData: IMember | null = ( await clientServiceRef.getClientsData('member', clientLogin!, { orders: { include: true } }) as IMember | null );

        if ( clientData !== null ) {
            if ( clientData.clientOrders.every(data => data.id !== clientOrderData.id) ) {
                throw new BadRequestException(`ChangeClientOrderStatus - client order instance of client '${ clientLogin! }' does not exists`);
            }
        }

        await this._prisma.clientOrder.update({ data: { status: 'processed' }, where: { id: clientOrderData.id } });
    }

    /**
        * Delete image data from database and file system.
        * 
        * @param   activeAdminDataId Admin id from currently request object.
        * @param   originalImageName Currently original image name from request body object.
        * 
        * @returns Success string.
    */
    public async deleteImage (activeAdminDataId: number, originalImageName: string): Promise<string> {
        const originalImagePath: string = join(this._appService.clientOriginalImagesDir, originalImageName);

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        const compressedImageIsExists: boolean = await imageControlServiceRef.findSameAdminCompressedImage(activeAdminDataId, null, originalImageName);
        const imageIsExists: boolean = await imageControlServiceRef.checkFileExists(join(this._appService.clientOriginalImagesDir, originalImageName));
        if ( !compressedImageIsExists || !imageIsExists ) {
            throw new BadRequestException(`DeleteImage - ${ !compressedImageIsExists ? 'compressed image does not exists' : 'original image does not exists' }`);
        }

        const deleteImageResult: boolean = await imageControlServiceRef.deleteImage(activeAdminDataId, originalImagePath);
        if ( deleteImageResult ) return 'SUCCESS';
        else throw new InternalServerErrorException('DeleteImage - delete error');
    }

    /**
        * Change display target of image stored in database and file system and save it.
        * 
        * @param   activeAdminData Admin data from currently request object.
        * @param   adminPanelData Currently request body admin panel data object.
        * 
        * @returns Result of validation possibility changing or success string.
    */
    public async changeImageDisplayTarget (activeAdminData: IJWTPayload, adminPanelData: IAdminPanelRequestBody): Promise<string> {
        const { id, login } = activeAdminData;
        const { originalImagePath } = await this._getOriginalImagePathWithActiveAdminLogin(id!, login!, adminPanelData);
        const existingCompressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({ where: { originalName: basename(originalImagePath) } });
        if ( !existingCompressedImageData ) throw new BadRequestException('ChangeImageDisplayTarget - compressed image does not exists');
        const { photographyType, displayType, dirPath, name, displayedOnHomePage, displayedOnGalleryPage } = existingCompressedImageData;
        
        const displayTargetPage: 'home' | 'gallery' | 'original' = adminPanelData.displayTargetPage;
        if ( displayTargetPage === 'home' ) {
            const homeImagesCount: number = await this._prisma.compressedImage.count({ where: { displayedOnHomePage: true } });
            if ( homeImagesCount >= 20 ) return 'MAXCOUNT';
        } else if ( displayTargetPage === 'gallery' ) {
            const galleryImagesCount: number = await this._prisma.compressedImage.count({ where: { displayedOnGalleryPage: true, photographyType } });
            if ( galleryImagesCount >= 25 ) return 'MAXCOUNT';
        }

        const compressedImageUpdateArgs: Prisma.CompressedImageUpdateArgs = {
            data: { },
            where: { name }
        };

        if ( displayTargetPage === 'home') {
            compressedImageUpdateArgs.data.displayedOnHomePage = true;
        
            if ( displayedOnHomePage ) compressedImageUpdateArgs.data.displayedOnHomePage = false;
            else if ( displayedOnGalleryPage ) compressedImageUpdateArgs.data.displayedOnGalleryPage = false;
        } else if ( displayTargetPage === 'gallery' ) {
            compressedImageUpdateArgs.data.displayedOnGalleryPage = true;
        
            if ( displayedOnGalleryPage ) compressedImageUpdateArgs.data.displayedOnGalleryPage = false;
            else if ( displayedOnHomePage ) compressedImageUpdateArgs.data.displayedOnHomePage = false;
        } else {
            if ( displayedOnHomePage ) compressedImageUpdateArgs.data.displayedOnHomePage = false;
            else if ( displayedOnGalleryPage ) compressedImageUpdateArgs.data.displayedOnGalleryPage = false;
        }

        const staticFilesHomeImagePath: string = join(this.staticCompressedImagesDirPath, 'home');
        const staticFilesGalleryImagePath: string = join(this.staticCompressedImagesDirPath, 'gallery', photographyType);
        const compressedImageOriginalPath: string = join(this._appService.clientCompressedImagesDir);

        let newImagePath: string = '';
        let newDirPath: string = '';

        if ( displayTargetPage === 'home' ) {
            if ( displayType !== 'horizontal' ) return 'WRONGDISPLAYTYPE';
        
            newImagePath = join(staticFilesHomeImagePath, name);
            newDirPath = staticFilesHomeImagePath;
        }
        else if ( displayTargetPage === 'gallery' ) {
            if ( displayType !== 'vertical' ) return 'WRONGDISPLAYTYPE';
        
            newImagePath = join(staticFilesGalleryImagePath, name);
            newDirPath = staticFilesGalleryImagePath;
        } else {
            newImagePath = join(compressedImageOriginalPath, name);
            newDirPath = compressedImageOriginalPath;
        }

        compressedImageUpdateArgs.data.dirPath = newDirPath;

        const currentlyCompressedImagePath: string = join(dirPath, name);

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        const compressedImageTempPath: string = imageControlServiceRef.getTempFilePath(currentlyCompressedImagePath);
        await copyFile(currentlyCompressedImagePath, compressedImageTempPath);
            
        try {
            await this._prisma.compressedImage.update(compressedImageUpdateArgs);
            await rename(currentlyCompressedImagePath, newImagePath);

            await unlink(compressedImageTempPath);
        } catch {
            // let errorMessage: string;

            if ( await imageControlServiceRef.checkFileExists(compressedImageTempPath) ) {
                await rename(compressedImageTempPath, currentlyCompressedImagePath).catch(() => {});

                // errorMessage = 'ChangeImageDisplayTarget - compressed image move error';
            } // else errorMessage = 'ChangeImageDisplayTarget - compressed image database update error';

            // throw new InternalServerErrorException(errorMessage);
            return 'FAILED';
        }

        return 'SUCCESS';
    }

    /**
        * Change data of image stored in database and save it.
        * 
        * @param   activeAdminData Admin data from currently request object.
        * @param   adminPanelData Currently request body admin panel data object.
        * 
        * @returns Success string.
    */
    public async changeImageData (activeAdminData: IJWTPayload, adminPanelData: IAdminPanelRequestBody): Promise<string> {
        const { id, login } = activeAdminData;
        const { originalImagePath } = await this._getOriginalImagePathWithActiveAdminLogin(id!, login!, adminPanelData);
        const { newImagePhotographyType, newImageDescription, newImageDisplayType } = adminPanelData;
        if ( !!newImagePhotographyType || !!newImageDescription || !!newImageDisplayType ) {
            const existingCompressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({ where: { originalName: basename(originalImagePath) } });
            if ( !existingCompressedImageData ) throw new BadRequestException('ChangeImageData - compressed image does not exists');
            const { dirPath, name, photographyType } = existingCompressedImageData;

            const compressedImageUpdateArgs: Prisma.CompressedImageUpdateArgs = {
                data: { },
                where: { name }
            };

            if ( newImagePhotographyType ) {
                compressedImageUpdateArgs.data.photographyType = newImagePhotographyType;

                const staticFilesHomeImagePath: string = join(this.staticCompressedImagesDirPath, 'home', name);
                const staticFilesGalleryImagePath: string = join(this.staticCompressedImagesDirPath, 'gallery', photographyType, name);
                const compressedImageOriginalPath: string = join(this._appService.clientCompressedImagesDir, name);

                const currentPath: string = join(dirPath, name);

                if ( currentPath !== staticFilesHomeImagePath && currentPath !== compressedImageOriginalPath ) {
                    const staticFilesGalleryImageNewPath: string = join(this.staticCompressedImagesDirPath, 'gallery', newImagePhotographyType, name);

                    await rename(staticFilesGalleryImagePath, staticFilesGalleryImageNewPath);
                }
            }

            if ( newImageDescription ) compressedImageUpdateArgs.data.description = newImageDescription;
            if ( newImageDisplayType ) compressedImageUpdateArgs.data.displayType = newImageDisplayType;

            await this._prisma.compressedImage.update(compressedImageUpdateArgs);
        }

        return 'SUCCESS';
    }

    /**
        * Set photography type image of image stored in database and file system and save it.
        * 
        * @param activeAdminData Admin data from currently request object.
        * @param adminPanelData Currently request body admin panel data object.
        * 
        * @returns Result of validation possibility setting or success string.
    */
    public async setPhotographyTypeImage (activeAdminData: IJWTPayload, adminPanelData: IAdminPanelRequestBody): Promise<string> {
        const { id, login } = activeAdminData;
        const { originalImagePath } = await this._getOriginalImagePathWithActiveAdminLogin(id!, login!, adminPanelData);
        const existingCompressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({ where: { originalName: basename(originalImagePath) } });
        if ( existingCompressedImageData === null ) {
            throw new BadRequestException('SetPhotographyTypeImage - compressed image does not exists');
        }
        if ( existingCompressedImageData.displayType !== 'horizontal' ) return 'WRONGDISPLAYTYPE';

        const { dirPath, name, originalName } = existingCompressedImageData;

        const imagePhotographyType: string = adminPanelData.imagePhotographyType!;

        const newPath: string = join(this.staticCompressedImagesDirPath, 'home', 'imagePhotographyTypes', name);
        const currentPath: string = join(dirPath, name);

        const currentPhotographyType: IImagePhotographyType | null = await this._prisma.imagePhotographyType.findUnique({ where: { name: imagePhotographyType } });
        if ( !currentPhotographyType ) throw new ConflictException('SetPhotographyTypeImage - image photography type instance does not exists');
        const { compressedImageName, compressedImageOriginalName } = currentPhotographyType;

        if ( compressedImageOriginalName && compressedImageName && extname(compressedImageOriginalName) ) {
            const deletePhotographyTypeImagePath: string = join(this.staticCompressedImagesDirPath, 'home', 'imagePhotographyTypes', compressedImageName);

            const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
            if ( await imageControlServiceRef.checkFileExists(deletePhotographyTypeImagePath) ) await unlink(deletePhotographyTypeImagePath);
        }

        await copyFile(currentPath, newPath);
            
        await this._prisma.imagePhotographyType.update({
            data: { 
                compressedImageOriginalName: originalName,
                compressedImageName: name
            }, where: { name: imagePhotographyType } 
        });

        return 'SUCCESS';
    }

    /**
        * Change description of photography type stored in database and save it.
        * 
        * @param adminPanelData Currently request body admin panel data object.
    */
    public async changePhotographyTypeDescription (adminPanelData: IAdminPanelRequestBody): Promise<void> {
        const { photographyTypeName, photographyTypeNewDescription } = adminPanelData;
        await this._prisma.imagePhotographyType.update({ data: { description: photographyTypeNewDescription }, where: { name: photographyTypeName } });
    }

    /**
        * Get original image path from request body and active admin login.
        * 
        * @param   activeAdminId Admin id from currently request object.
        * @param   activeAdminLogin Admin login from currently request object.
        * @param   adminPanelData Currently request body admin panel data object.
        * 
        * @returns Original image path and active admin login.
    */
    private async _getOriginalImagePathWithActiveAdminLogin (activeAdminId: number, activeAdminLogin: string, adminPanelData: IAdminPanelRequestBody): Promise<{ originalImagePath: string, activeAdminLogin: string }> {
        const originalImagePath: string = await this._validateImageControlRequests(adminPanelData, activeAdminId);

        return { originalImagePath, activeAdminLogin };
    }

    /**
        * Validate possibility changing image data stored in database and file system.
        * 
        * @param   adminPanelData Currently request body admin panel data object.
        * @param   activeAdminId Admin id from currently request object.
        * 
        * @returns Original image path from request body.
    */
    private async _validateImageControlRequests (adminPanelData: IAdminPanelRequestBody, activeAdminId: number): Promise<string> {
        const { originalImageName, displayTargetPage, newImagePhotographyType } = adminPanelData;

        const originalImagePath: string = join(this._appService.clientOriginalImagesDir, originalImageName);

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        const existingCompressedImageData: ICompressedImageWithoutRelationFields = await imageControlServiceRef.findSameAdminCompressedImage(activeAdminId, null, originalImageName, true);
        const imageIsExists: boolean = await imageControlServiceRef.checkFileExists(join(this._appService.clientOriginalImagesDir, originalImageName));
        if ( !imageIsExists ) throw new BadRequestException('ValidateImageControlRequests - original image does not exists');

        const { displayedOnGalleryPage, photographyType, dirPath, name } = existingCompressedImageData;
        
        if ( displayedOnGalleryPage && ( [ 'home', 'gallery', 'original' ].includes(displayTargetPage)
            || newImagePhotographyType! in Image_photography_type
        ) ) {
            const staticFilesGalleryImagePath: string = join(this.staticCompressedImagesDirPath, 'gallery', photographyType, name);

            if ( join(dirPath, name) !== staticFilesGalleryImagePath ) {
                throw new ConflictException(`ValidateImageControlRequests - compressed image '${ name }' does not exists in directory`);
            }
        }
        
        return originalImagePath;
    }
}