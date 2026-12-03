import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ClientProxy } from '@nestjs/microservices';;
import { Client_type, Image_display_type, Image_photography_type, Prisma } from '@prisma/client';
import type { Response } from 'express';

import { createReadStream } from 'node:fs';
import type { ReadStream } from 'node:fs';
import { join, basename, extname } from 'node:path';

import ms from 'ms';

import { AdminPanelModule } from '@/src/common-entities/admin-panel/admin-panel.module';
import { AuthModule } from '@/src/common-entities/auth/auth.module';
import { ImageControlModule } from '../image-control/image-control.module';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';
import { JwtControlService } from '@/src/common-entities/auth/services/jwt-control/jwt-control.service';
import { MailService } from '@/src/services/mail/mail.service';
import { AdminPanelService } from '@/src/common-entities/admin-panel/services/admin-panel/admin-panel.service';
import { AuthService } from '@/src/common-entities/auth/services/auth/auth.service';
import { ImageControlService } from '@/src/common-entities/image-control/image-control.service';

import { RabbitMQRoutingKey } from '@/src/common-entities/rabbitmq/rabbitmq.config.options';

import type { 
    IClientOrdersInfoData, ICookieSerializeOptions, IDownloadingOriginalImageData, IEmailMessagePayload, 
    IGalleryCompressedImagesData, IRequest, IClientGetOptions, IDownloadOriginalImageOptions, IGetClientOrdersOptions,
    IAdmin, IAdminWithoutRelationFields, IClientOrderWithoutRelationFields, ICompressedImageWithoutRelationFields, IDiscount,
    IImagePhotographyType, IMember, IMemberWithClientOrdersCount, IMemberWithoutRelationFields, IJWTPayload,
    TClientData,
    IClientRequestBody
} from '@photographer-project/types';

@Injectable()
export class ClientService {
    public compressedImagesDirPath: string;

    constructor (
        private readonly _prisma: PrismaService,
        private readonly _jwtService: JwtService,
        private readonly _configService: ConfigService,
        
        private readonly _appService: AppService,
        private readonly _jwtControlService: JwtControlService,
        private readonly _mailService: MailService,

        @Inject('RABBITMQ_EMAIL_SERVICE') private _rabbitMQClient: ClientProxy
    ) { 
        this.compressedImagesDirPath = join(this._appService.staticFilesDirPath, 'images_thumbnail');
    }

    /**
        * Get compressed images data object from database.
        * 
        * @param   imagesType Images type to select image folder.
        * @param   imageDisplayType Image orientation.
        * @param   imagesExistsCount Number of images already received.
        * 
        * @returns Compressed images object with additional data.
    */
    public async getCompressedImagesData (imagesType: 'home' | string, imageDisplayType: Image_display_type, imagesExistsCount: number): Promise<IGalleryCompressedImagesData | ICompressedImageWithoutRelationFields[]> {
        const imagesLimit: number = 8;

        const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
        const compressedImagesData: ICompressedImageWithoutRelationFields[] = await imageControlServiceRef.getCompressedImages({
            find: {
                selectFields: { 
                    name: true,
                    photographyType: true,
                    displayType: true,
                    description: true,
                    uploadDate: true
                },
                displayTypes: [ imageDisplayType ],
                displayedOnHomePage: imagesType === 'home' ? true : undefined,
                photographyTypes: imagesType !== 'home' ? [ imagesType ] as Image_photography_type[] : undefined
            },
            imagesLimit: imagesType !== 'home' ? imagesLimit : undefined,
            imagesExistsCount: imagesType !== 'home' ? imagesExistsCount : undefined
        });

        if ( imagesType !== 'home' ) {
            const commonCompressedImagesCount: number = await this._prisma.compressedImage.count({ where: { displayType: imageDisplayType, photographyType: imagesType as Image_photography_type } });
            const imagePhotographyTypeData: IImagePhotographyType = await this.getImagePhotographyTypesData('gallery', false, imagesType);

            return {
                compressedImagesDataList: compressedImagesData,
                photographyTypeDescription: imagePhotographyTypeData.description ?? '',
                additionalImagesExists: commonCompressedImagesCount > imagesExistsCount + compressedImagesData.length && commonCompressedImagesCount > imagesLimit
            }
        }

        return compressedImagesData;
    }

    /**
        * Get discounts data for client from database.
        * 
        * @returns Discounts data array.
    */
    public async getDiscountsData (): Promise<IDiscount[]> {
        const adminPanelServiceRef: AdminPanelService = await this._appService.getServiceRef(AdminPanelModule, AdminPanelService);
        return adminPanelServiceRef.getDiscountsData();
    }

    /**
        * Downloading original image.
        * 
        * @param   res Currently response object.
        * @param   options Download original image options.
        * 
        * @returns Original image stream.
    */
    public async downloadOriginalImage (res: Response, options: IDownloadOriginalImageOptions): Promise<ReadStream> {
        const downloadingOriginalImageData: IDownloadingOriginalImageData = { 
            name: '',
            path: '',
            extension: ''
        };

        const { imagePath, compressedImageName } = options;

        if ( !!imagePath || !!compressedImageName ) {
            const existingCompressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findUnique({ 
                where: { name: imagePath ? basename(imagePath) : compressedImageName } 
            });
            if ( existingCompressedImageData !== null ) {
                const { originalName, originalDirPath } = existingCompressedImageData;

                downloadingOriginalImageData.name = originalName;
                downloadingOriginalImageData.path = imagePath ?? join(originalDirPath, originalName);
                downloadingOriginalImageData.extension = extname(basename(originalName)).replace('.', '');
            } else throw new BadRequestException('DownloadOriginalImage - compressed image does not exists');
        }

        const imageReadStream: ReadStream = createReadStream(downloadingOriginalImageData.path);

        res.set({
            'Content-Type': `image/${ downloadingOriginalImageData.extension === 'jpg' ? 'jpeg' : downloadingOriginalImageData.extension }`,
            'Content-Disposition': `attachment; filename=${ encodeURIComponent(downloadingOriginalImageData.name) }`,
        });

        return imageReadStream;
    }

    /**
        * Get image photography types data from database for the home page.
        *
        * @param targetPage The page where the images should be located ('home').
        * @param includeDescription Include a description of each image in the resulting data.
        * 
        * @returns A 2D array of image photography types data.
    */
    public getImagePhotographyTypesData (targetPage: 'home', includeDescription: boolean): Promise<IImagePhotographyType[][]>
    /**
        * Get image photography types data from database for the admin page.
        * 
        * @param   targetPage The page where the images should be located ('admin').
        * @param   includeDescription Include a description of each image in the resulting data.
        * 
        * @returns An array of image photography types data.
    */
    public getImagePhotographyTypesData (targetPage: 'admin', includeDescription: boolean): Promise<IImagePhotographyType[]>
    /**
        * Get image photography types data from database for home or admin pages.
        * 
        * @param   targetPage The page where the images should be located ('home' or 'admin').
        * @param   includeDescription Include a description of each image in the resulting data.
        * 
        * @returns A 1D or 2D array of image photography types data.
    */
    public getImagePhotographyTypesData (targetPage: 'home' | 'admin', includeDescription: boolean): Promise<IImagePhotographyType[][] | IImagePhotographyType[]>
    /**
        * Get image photography types data from database for the gallery page.
        * 
        * @param   targetPage The page where the images should be located ('gallery').
        * @param   includeDescription Include a description of each image in the resulting data.
        * @param   [photographyTypeName] Gallery photography type. If specified, only photos of this type will be retrieved.
        * 
        * @returns A single image photography type object.
    */
    public getImagePhotographyTypesData (targetPage: 'gallery', includeDescription: boolean, photographyTypeName?: string): Promise<IImagePhotographyType>
    /**
        * Get image photography types data from database.
        *
        * @param targetPage The page where the images should be located.
        * @param includeDescription Include a description of each image in the resulting data.
        * @param [photographyTypeName] Gallery photography type. If specified, only photos of this type will be retrieved.
        * 
        * @returns Image photography types data (2D array, 1D array, or single object depending on targetPage).
    */
    public async getImagePhotographyTypesData (targetPage: 'home' | 'admin' | 'gallery', includeDescription: boolean, photographyTypeName?: string
    ): Promise<IImagePhotographyType[][] | IImagePhotographyType[] | IImagePhotographyType> {
        const photographyTypesData: IImagePhotographyType[] = await this._prisma.imagePhotographyType.findMany({ 
            select: {
                name: true,
                compressedImageOriginalName: true,
                compressedImageName: true,
                description: includeDescription
            }
        });

        let photographyTypesDataRawDataFinalResult: IImagePhotographyType[][] | IImagePhotographyType[] | IImagePhotographyType | undefined = undefined;

        switch ( targetPage ) {
            case 'home': { 
                const reducedPhotographyTypesData: IImagePhotographyType[][] = [];

                for ( let i = 0; i < photographyTypesData.length; i += 2 ) {
                    reducedPhotographyTypesData.push(photographyTypesData.slice(i, i + 2));
                }

                photographyTypesDataRawDataFinalResult = reducedPhotographyTypesData; 
                
                break; 
            }
            case 'admin': { photographyTypesDataRawDataFinalResult = photographyTypesData; break; }
            case 'gallery': { photographyTypesDataRawDataFinalResult = photographyTypesData.find(data => data.name === photographyTypeName) as IImagePhotographyType; break; }
        }

        return photographyTypesDataRawDataFinalResult;
    }

    /**
        * Change client locale via cookies.
        * 
        * @param   req Currently request object.
        * @param   newLocale New client locale name.
        * @param   res Currently response object.
        * 
        * @returns Updated access token.
    */
    public async changeLocale (req: IRequest, newLocale: string, res: Response): Promise<string> {
        const token: string = this._jwtControlService.extractTokenFromHeader(req)!;

        const cookieSerializeOptions: ICookieSerializeOptions = this._appService.cookieSerializeOptions;

        let decodedToken: IJWTPayload | null = null;
        let tokenExpiresIn: number | null = null;
        let updatedAccess_token: string | null = null;

        decodedToken = this._jwtService.decode(token)!;

        const dateNow: number = Date.now();

        const tokenExpiresAt: number = new Date(ms(`${ decodedToken.exp! }s`)).getTime();
        tokenExpiresIn = Math.round(new Date(tokenExpiresAt - dateNow).getTime() / 1000);

        decodedToken.locale = newLocale;

        delete decodedToken.iat;
        delete decodedToken.exp;

        updatedAccess_token = await this._jwtService.signAsync(decodedToken, { expiresIn: tokenExpiresIn }); // secret: this._configService.getOrThrow<string>('JWT_SECRETCODE')

        cookieSerializeOptions.maxAge = ms(`${ tokenExpiresIn }s`);

        res.cookie('locale', newLocale, cookieSerializeOptions);

        return updatedAccess_token;
    }

    /**
        * Create client order, save into database and send mail to admin mail address.
        * 
        * @param   validatedAdminPayload Currently active client data from JWT.
        * @param   clientData Currently request body client data object.
        * @param   res Currently response object.
        * @param   clientLocale Client currently language from cookie.
        * @param   __secure_fgp `__secure_fgp` cookie from currently request object.
    */
    public async createOrder (validatedAdminPayload: IJWTPayload | undefined, clientData: IClientRequestBody, res: Response, clientLocale: string, __secure_fgp: string): Promise<void> {
        const authServiceRef: AuthService = await this._appService.getServiceRef(AuthModule, AuthService);
        const activeClientData: IJWTPayload = await authServiceRef.getActiveClient(validatedAdminPayload, __secure_fgp, res, clientLocale);
        const { login, type, id: activeClientId } = activeClientData;

        const { imagePhotographyType, orderType, clientPhoneNumber, comment } = clientData;

        const newClientOrderId: number = Date.now();

        const existingClientOrderData: IClientOrderWithoutRelationFields | null = await this._prisma.clientOrder.findUnique({ where: { id: activeClientId! } });
        if ( existingClientOrderData ) throw new BadRequestException(`CreateOrder - order instance with same id is exists, login --- ${ login ?? '-' }`);

        if ( type === 'member' ) {
            await this._prisma.member.update({
                data: { 
                    clientOrders: { 
                        create: {
                            id: newClientOrderId,
                            photographyType: imagePhotographyType,
                            type: orderType,
                            phoneNumber: clientPhoneNumber,
                            comment: comment
                        }
                    }
                },
                where: { id: activeClientId! }
            });
        }

        let mailImagePhotographyTypeText: string;
        let mailOrderType: string;
        
        switch ( imagePhotographyType ) {
            case 'individual': { mailImagePhotographyTypeText = "Индивидуальная съёмка"; break; }
            case 'children': { mailImagePhotographyTypeText = "Детская съёмка"; break; }
            case 'wedding': { mailImagePhotographyTypeText = "Свадебная съёмка"; break; }
            case 'family': { mailImagePhotographyTypeText = "Семейная съёмка"; break; }
        }

        switch ( orderType ) {
            case 'consultation': { mailOrderType = "Консультация"; break; }
            case 'full': { mailOrderType = "Полноценный заказ"; break; }
        }

        const mailBody: string = `
            <div>
                <div>
                    <p>Тип съёмки - <span style="font-weight: 600;">${ mailImagePhotographyTypeText }</span></p>
                </div>
                <div>
                    <p>Тип заказа - <span style="font-weight: 600;">${ mailOrderType }</span></p>
                </div>
                <div>
                    <p>Номер телефона клиента - <span style="font-weight: 600;">${ clientPhoneNumber }</span></p>
                </div>
                <div>
                    <p>Логин клиента - <span style="font-weight: 600;">${ activeClientData.login ?? "Гость" }</span></p>
                </div>
                <div>
                    <p>Дополнительная информация от клиента - ${ comment ?? '<span style="font-weight: 600;">Отсутствует</span>' }</p>
                </div>
            </div>
        `;

        this._rabbitMQClient.emit<string, IEmailMessagePayload>(RabbitMQRoutingKey.EMAIL, { 
            recipientEmail: this._configService.getOrThrow<string>('CLIENT_ORDERS_RECIPIENTEMAIL'),
            subject: 'Новый заказ',
            bodyText: mailBody
        });

        if ( activeClientData.type === 'member' ) await this.registerClientLastActivityLoginTime(activeClientData, 'activityDate');
    }

    /**
        * Get members data from database.
        * 
        * @param   clientType Client type for select ('member').
        * 
        * @returns Members data array of objects or single object.
    */
    public getClientsData (clientType: 'member'): Promise<IMember | IMemberWithoutRelationFields | IMemberWithClientOrdersCount | IMember[] | IMemberWithoutRelationFields[] | IMemberWithClientOrdersCount[] | null>
    /**
        * Get admin clients data from database.
        * 
        * @param   clientType Client type for select ('admin').
        * 
        * @returns Admin clients data array of objects or single object.
    */
    public getClientsData (clientType: 'admin'): Promise<IAdmin | IAdminWithoutRelationFields | IAdmin[] | IAdminWithoutRelationFields[] | null>
    /**
        * Get member data from database.
        * 
        * @param   clientType Client type for select ('member').
        * @param   loginList Member login for select.
        * 
        * @returns Member data object.
    */
    public getClientsData (clientType: 'member', loginList: string): Promise<IMember | IMemberWithoutRelationFields | IMemberWithClientOrdersCount | null>
    /**
        * Get admin data from database.
        * 
        * @param   clientType Client type for select ('admin').
        * @param   loginList Admin login for select.
        * 
        * @returns Admin data object.
    */
    public getClientsData (clientType: 'admin', loginList: string): Promise<IAdmin | IAdminWithoutRelationFields | null>
    /**
        * Get members data from database.
        * 
        * @param   clientType Client type for select ('member').
        * @param   [loginList] List of members login for select.
        * 
        * @returns Members data array of objects.
    */
    public getClientsData (clientType: 'member', loginList?: string[]): Promise<IMember[] | IMemberWithoutRelationFields[] | null>
    /**
        * Get admin clients data from database.
        * 
        * @param   clientType Client type for select ('admin').
        * @param   [loginList] List of admins clients login for select.
        * 
        * @returns Admin clients data array of objects.
    */
    public getClientsData (clientType: 'admin', loginList?: string[]): Promise<IAdmin[] | IAdminWithoutRelationFields[] | null>
    /**
        * Get member data from database.
        * 
        * @param   clientType Client type for select ('member').
        * @param   loginList Member login for select.
        * @param   [options] Client get options object.
        * 
        * @returns Member data object.
    */
    public getClientsData (clientType: 'member', loginList: string, options?: IClientGetOptions): Promise<IMember | IMemberWithoutRelationFields | IMemberWithClientOrdersCount | null>
    /**
        * Get admin data from database.
        * 
        * @param   clientType Client type for select ('admin').
        * @param   loginList Admin login for select.
        * @param   [options] Client get options object.
        * 
        * @returns Admin data object.
    */
    public getClientsData (clientType: 'admin', loginList: string, options?: IClientGetOptions): Promise<IAdmin | IAdminWithoutRelationFields | null>
    /**
        * Get members data from database.
        * 
        * @param   clientType Client type for select ('member').
        * @param   [loginList] List of members login for select.
        * @param   [options] Client get options object.
        * 
        * @returns Members data array of objects or single object.
    */
    public getClientsData (clientType: 'member', loginList?: string[] | string, options?: IClientGetOptions): Promise<IMember[] | IMemberWithoutRelationFields[] | IMember | IMemberWithoutRelationFields | IMemberWithClientOrdersCount>
    /**
        * Get admin clients data from database.
        * 
        * @param   clientType Client type for select ('admin').
        * @param   [loginList] List of admin clients login for select.
        * @param   [options] Client get options object.
        * 
        * @returns Admin clients data array of objects or single object.
    */
    public getClientsData (clientType: 'admin', loginList?: string[] | string, options?: IClientGetOptions): Promise<IAdmin[] | IAdminWithoutRelationFields[] | IAdmin | IAdminWithoutRelationFields>
    /**
        * Get clients data from database.
        * 
        * @param   clientType Client type for select.
        * @param   [loginList] List of clients login for select.
        * @param   [options] Client get options object.
        * 
        * @returns Clients data array of objects or single object.
    */
    public async getClientsData (clientType: Client_type, loginList?: string | string[], options?: IClientGetOptions): Promise<TClientData | null> {
        const findArgs: Prisma.MemberFindManyArgs | Prisma.MemberFindFirstArgs | Prisma.AdminFindManyArgs | Prisma.AdminFindFirstArgs = {
            skip: options?.skip,
            take: options?.take,
            select: options?.selectFields
        };

        let clients: TClientData | null = null;

        if ( clientType === 'member' ) {
            const ordersOption = options?.orders;
            if ( ordersOption ) {
                const { include, whereStatus, includeCount } = ordersOption;

                findArgs.select ??= { ...( 
                    include ? { clientOrders: undefined } : 
                    includeCount ? { _count: undefined } : undefined 
                )};
                if ( include ) findArgs.select.clientOrders ??= { where: { status: whereStatus } };
                if ( includeCount ) findArgs.select._count ??= { select: { clientOrders: { where: { status: whereStatus } } } };
            }

            if ( loginList ) {
                findArgs.where ??= { ...( !Array.isArray(loginList) ? { login: loginList } : { login: { in: loginList }} )};
                if ( !Array.isArray(loginList) ) {
                    findArgs.where.login ??= loginList;

                    clients = await this._prisma.member.findFirst(findArgs);
                } else {
                    findArgs.where.login ??= { in: loginList };

                    clients = await this._prisma.member.findMany(findArgs);
                }
            } else clients = await this._prisma.member.findMany(findArgs);
        } else {
            const compressedImagesOption = options?.compressedImages;
            if ( compressedImagesOption ) {
                if ( compressedImagesOption.include ) {
                    ( findArgs as Prisma.AdminFindManyArgs | Prisma.AdminFindFirstArgs ).select = { compressedImages: undefined };
                    ( findArgs.select as Prisma.AdminSelect ).compressedImages = {
                        select: compressedImagesOption.selectFields,
                        where: {
                            name: { in: compressedImagesOption.whereNameArr },
                            photographyType: { in: compressedImagesOption.wherePhotographyTypes },
                            displayType: { in: compressedImagesOption.whereDisplayTypes },
                            uploadDate: compressedImagesOption.dateFrom && compressedImagesOption.dateUntil ? {
                                gte: compressedImagesOption.dateFrom,
                                lte: compressedImagesOption.dateUntil
                            } : undefined
                        },
                        orderBy: compressedImagesOption.orderBy,
                        skip: compressedImagesOption.skip,
                        take: compressedImagesOption.take
                    };
                }
            }

            if ( loginList ) {
                if ( !Array.isArray(loginList) ) {
                    findArgs.where ??= { login: loginList };

                    clients = await this._prisma.admin.findFirst(findArgs as Prisma.AdminFindFirstArgs);
                } else {
                    findArgs.where!.login = { in: loginList };

                    clients = await this._prisma.admin.findMany(findArgs as Prisma.AdminFindManyArgs);
                }
            } else clients = await this._prisma.admin.findMany(findArgs as Prisma.AdminFindManyArgs);
        }

        return clients;
    }

    /**
        * Check client is exists in database.
        * 
        * @param   login Login for checking client.
        * 
        * @returns Client data.
    */
    public async checkAnyClientDataExists (login: string | null): Promise<IAdminWithoutRelationFields | IMemberWithoutRelationFields | null> {
        let clientData: IAdminWithoutRelationFields | IMemberWithoutRelationFields | null = null;
        clientData = await this.getClientsData('member', login ?? '');
        if ( !clientData ) clientData = await this.getClientsData('admin', login ?? '');

        return clientData;
    }

    /**
        * Get client one order info from database.
        * 
        * @param   loginList Login for search order of specific client.
        * @param   options Client orders options object.
        * 
        * @returns Client order info object.
    */
    public getClientOrdersInfo (loginList: string, options: IGetClientOrdersOptions): Promise<IClientOrdersInfoData>
    /**
        * Get client orders info from database.
        * 
        * @param   loginList Login list for search orders of specific clients.
        * @param   options Client orders options object.
        * 
        * @returns Client orders info array of objects.
    */
    public getClientOrdersInfo (loginList: string[], options: IGetClientOrdersOptions): Promise<IClientOrdersInfoData[]>
    /**
        * Get client orders info from database.
        * 
        * @param   loginList Login list for search orders of specific client or clients (null).
        * @param   options Client orders options object.
        * 
        * @returns Client orders info array of objects.
    */
    public getClientOrdersInfo (loginList: null, options: IGetClientOrdersOptions): Promise<IClientOrdersInfoData[]>
    /**
        * Get client orders info from database.
        * 
        * @param   loginList Login list for search orders of specific client or clients.
        * @param   options Client orders options object.
        * 
        * @returns Client orders info array of objects or single object.
    */
    public async getClientOrdersInfo (loginList: string | string[] | null, options: IGetClientOrdersOptions): Promise<IClientOrdersInfoData | IClientOrdersInfoData[]> {
        const { status, fromDate, untilDate, existsCount, ordersLimit } = options;
        const memberIncludeClientOrderCountArgs: Prisma.MemberInclude = {
            _count: {
                select: {
                    clientOrders: {
                        where: {
                            status: status,
                            createdDate: {
                                gte: fromDate,
                                lte: untilDate
                            }
                        }
                    }
                }
            }
        };

        const clientFindManyArgs: Prisma.MemberFindManyArgs = {
            skip: existsCount,
            take: ordersLimit,
            include: memberIncludeClientOrderCountArgs
        }

        let clientsOrdersInfoData: IClientOrdersInfoData | IClientOrdersInfoData[] | null = null;

        if ( !loginList ) {
            const clientsData: IMemberWithClientOrdersCount[] = ( await this._prisma.member.findMany(clientFindManyArgs) as IMemberWithClientOrdersCount[] );

            clientsOrdersInfoData = [];

            if ( !existsCount || existsCount === 0 ) {
                ( ( clientFindManyArgs.include!._count as Prisma.MemberCountOutputTypeDefaultArgs )
                .select!.clientOrders as Prisma.MemberCountOutputTypeCountClientOrdersArgs ).where!.memberId = {
                    equals: null
                };

                clientsOrdersInfoData.push({
                    login: 'guest',
                    ordersCount: await this._prisma.clientOrder.count({
                        where: {
                            status: status,
                            createdDate: {
                                gte: fromDate,
                                lte: untilDate
                            }
                        }
                    })
                });

                delete ( ( clientFindManyArgs.include!._count as Prisma.MemberCountOutputTypeDefaultArgs )
                .select!.clientOrders as Prisma.MemberCountOutputTypeCountClientOrdersArgs ).where!.memberId;
            }

            for ( const client of clientsData ) {
                this._pushMembersOrdersInfoData(clientsOrdersInfoData, client.login, client._count!.clientOrders, true);
            }
        } else {
            if ( !Array.isArray(loginList) ) {
                const clientData: IMemberWithClientOrdersCount = await this._checkMemberIsExists(loginList, memberIncludeClientOrderCountArgs);

                try {
                    this._pushMembersOrdersInfoData(clientsOrdersInfoData! as IClientOrdersInfoData, loginList, clientData._count!.clientOrders, false);
                } catch { }
            } else {
                for ( const login of loginList ) {
                    const clientData: IMemberWithClientOrdersCount = await this._checkMemberIsExists(login, memberIncludeClientOrderCountArgs);

                    if ( !clientsOrdersInfoData ) clientsOrdersInfoData = [];

                    this._pushMembersOrdersInfoData(clientsOrdersInfoData, login, clientData._count!.clientOrders, true);
                }
            }
        }

        return clientsOrdersInfoData as IClientOrdersInfoData | IClientOrdersInfoData[];
    }

    /**
        * Create member orders info data object.
        * 
        * @param data Member orders info data object.
        * @param memberLogin Member login.
        * @param memberOrdersCount Member orders count.
        * @param isPush Set to `false` to create data.
        * 
        * @returns New member orders info data object.
    */
    private _pushMembersOrdersInfoData (data: IClientOrdersInfoData, memberLogin: string, memberOrdersCount: number, isPush: false): IClientOrdersInfoData
    /**
        * Push member orders info data into an existing array.
        * 
        * @param data Member orders info data array.
        * @param memberLogin Member login.
        * @param memberOrdersCount Member orders count.
        * @param isPush Set to `true` to push into array.
    */
    private _pushMembersOrdersInfoData (data: IClientOrdersInfoData[], memberLogin: string, memberOrdersCount: number, isPush: true): void
    private _pushMembersOrdersInfoData (data: IClientOrdersInfoData[] | IClientOrdersInfoData, memberLogin: string, memberOrdersCount: number, isPush: boolean): void | IClientOrdersInfoData {
        if ( isPush ) {
            try {
                if ( Array.isArray(data) ) {
                    data.push({
                        login: memberLogin,
                        ordersCount: memberOrdersCount
                    });
                }
            } catch { }
        } else return {
            login: memberLogin,
            ordersCount: memberOrdersCount
        };
    }

    /**
        * Check member is exists and return his data.
        * 
        * @param   login Member login.
        * @param   includeArgs Prisma member include args.
        * 
        * @returns Member data object.
    */
    private async _checkMemberIsExists (login: string, includeArgs: Prisma.MemberInclude): Promise<IMemberWithClientOrdersCount> {
        const clientData: IMemberWithClientOrdersCount | null = ( await this._prisma.member.findUnique({ 
            where: { login },
            include: includeArgs
        }) as IMemberWithClientOrdersCount | null );
        if ( !clientData ) throw new BadRequestException('GetClientOrdersInfo - member instance does not exists');

        return clientData;
    }

    /**
        * Register client last activity date or sign in date and save into database.
        * 
        * @param   clientData JWT payload.
    */
    public async registerClientLastActivityLoginTime (clientData: IJWTPayload, activityType: 'activityDate' | 'signInDate'): Promise<void> {
        const { type, id } = clientData;

        if ( type === 'member' ) {
            await this._prisma.member.update({
                data: activityType === 'activityDate' ? { lastActiveDate: new Date() } : { lastSignInDate: new Date() },
                where: { id: id! }
            });
        } else if ( type === 'admin' ) {
            await this._prisma.admin.update({
                data: activityType === 'activityDate' ? { lastActiveDate: new Date() } : { lastSignInDate: new Date() },
                where: { id: id! }
            });
        }
    }
}