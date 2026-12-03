import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import type { Prisma } from '@prisma/client';

import { mkdir, access, constants, unlink, rename } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import type { ReadStream } from 'node:fs';
import { join, dirname, basename, extname, parse, sep } from 'node:path';
import type { ParsedPath } from 'node:path';

import sharp from 'sharp';
import type { SharpOptions } from 'sharp';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';

import { 
    ICompressImageData, IImageCompressionJobData, ICompressedImageGetOptions, 
    IClientGetCompressedImagesOptions, ICompressedImageWithoutRelationFields 
} from '@photographer-project/types';

@Injectable()
export class ImageControlService {
    public staticCompressedImagesDirPath: string;

    constructor (
        @InjectQueue('image-compression') private readonly _imageQueue: Queue<IImageCompressionJobData>,
        
        private readonly _prisma: PrismaService,

        private readonly _appService: AppService
    ) { 
        this.staticCompressedImagesDirPath = join(this._appService.staticFilesDirPath, 'images_thumbnail');
    }

    private async _queueImagesCompression (imagesData: Array<IImageCompressionJobData>): Promise<void> {
        const jobs = imagesData.map(imageData => ({
            name: 'compress-image',
            data: {
                ...imageData
            },
            opts: {
                attempts: 3,
                backoff: {
                    type: 'exponential',
                    delay: 1000,
                },
                removeOnComplete: true,
                removeOnFail: 100
            }
        }));

        await this._imageQueue.addBulk(jobs);
    }

    /**
        * Get compressed images data.
        * 
        * @param   options Get options.
        * 
        * @returns Compressed images array.
    */
    public async getCompressedImages (options: ICompressedImageGetOptions): Promise<ICompressedImageWithoutRelationFields[]> {
        const { imagesExistsCount, imagesLimit, dateFrom, dateUntil, find, sortBy, adminData } = options;
        const clientGetCompressedImagesOptions: IClientGetCompressedImagesOptions = {
            include: true,
            skip: imagesExistsCount,
            take: imagesLimit,
            dateFrom: dateFrom,
            dateUntil: dateUntil
        }

        if ( find ) {
            if ( find.imageTitles ) clientGetCompressedImagesOptions.whereNameArr = find.imageTitles;
            if ( find.selectFields ) clientGetCompressedImagesOptions.selectFields = find.selectFields;
            if ( find.photographyTypes ) clientGetCompressedImagesOptions.wherePhotographyTypes = find.photographyTypes;
            if ( find.displayTypes ) clientGetCompressedImagesOptions.whereDisplayTypes = find.displayTypes;
            if ( find.displayedOnHomePage !== undefined ) clientGetCompressedImagesOptions.displayedOnHomePage = find.displayedOnHomePage;
        }

        const orderBy: Prisma.CompressedImageOrderByWithRelationInput = { };

        if ( sortBy ) {
            switch ( sortBy ) {
                case 'originalName': { orderBy.originalName = 'asc'; break; }
                case 'originalSize': { orderBy.originalSize = 'asc'; break; }
                case 'photographyType': { orderBy.photographyType = 'asc'; break; }
                case 'displayType': { orderBy.displayType = 'asc'; break; }
                case 'uploadDate': { orderBy.uploadDate = 'desc'; break; }
                case 'displayedOnHomePage': { orderBy.displayedOnHomePage = 'desc'; break; }
                case 'displayedOnGalleryPage': { orderBy.displayedOnGalleryPage = 'desc'; break; }
            }
        }

        clientGetCompressedImagesOptions.orderBy = orderBy;

        const compressedImagesGetArgs: Prisma.Admin$compressedImagesArgs = {
            skip: imagesExistsCount,
            take: imagesLimit,
            select: find?.selectFields,
            where: {
                name: find?.imageTitles ? { in: find.imageTitles } : undefined,
                photographyType: find?.photographyTypes ? {
                    in: find.photographyTypes
                } : undefined,
                displayType: find?.displayTypes ? {
                    in: find.displayTypes
                } : undefined,
                displayedOnHomePage: find?.displayedOnHomePage,
                uploadDate: dateFrom && dateUntil ? {
                    gte: dateFrom,
                    lte: dateUntil
                } : undefined
            },
            orderBy
        };

        let compressedImagesData: ICompressedImageWithoutRelationFields[] = [];

        if ( adminData ) {
            const emptyAdminDataWithCompressedImages = await this._prisma.admin.findUnique({ where: { login: adminData.login! }, select: { compressedImages: compressedImagesGetArgs } });

            const uncheckedCompressedImagesData = emptyAdminDataWithCompressedImages?.compressedImages;
            compressedImagesData = !uncheckedCompressedImagesData ? [] : uncheckedCompressedImagesData;
        } else compressedImagesData = await this._prisma.compressedImage.findMany(compressedImagesGetArgs);

        return compressedImagesData;
    }

    /**
        * Compressed image using sharp and save compressed image in file system and compressed image data in database.
        * 
        * @param   activeClientId Current active client id.
        * @param   compressImageData Original image data.
        * @param   options Sharp options for compressing.
        * 
        * @returns Logical result of compression.
    */
    public async compressImage (activeClientId: number, compressImageData: ICompressImageData, options?: SharpOptions): Promise<void> {
        const { originalImagePath, outputDirPath, originalImageSize, imageAdditionalData } = compressImageData;
        const { photographyType, displayType, description } = imageAdditionalData;

        const originalImageDirPath: string = dirname(originalImagePath);
        const originalImageName: string = basename(originalImagePath);

        const outputImageName: string = `${ basename(originalImagePath, extname(originalImagePath)) }_thumb.webp`;
        const outputImagePath: string = join(outputDirPath, outputImageName);

        const outputTempFilePath: string = this.getTempFilePath(outputImagePath);

        const { width, height } = await sharp(originalImagePath).metadata();

        await this._queueImagesCompression([{
            imageData: {
                activeClientId,
                outputTempFilePath,
                updateImageData: {
                    name: outputImageName,
                    dirPath: outputDirPath,
                    originalName: originalImageName,
                    originalDirPath: originalImageDirPath,
                    originalSize: originalImageSize,
                    photographyType,
                    displayType,
                    description,
                }
            },
            originalImagePath,
            outputImagePath: outputTempFilePath,
            resizeOptions: {
                widthOrOptions: Math.round(width as number / 2),
                height: Math.round(height as number / 2)
            },
            options: options ?? {}
        }]);
    }

    /**
        * Get image thumbnail for client.
        * 
        * @param   req Currently request object.
        * @param   originalName Original image name for thumbnail.
        * 
        * @returns Image read stream.
    */
    public async getImageThumbnail (originalName: string): Promise<ReadStream> {
        const originalImagePath: string = join(this._appService.clientOriginalImagesDir, originalName);

        if ( !( await this.checkFileExists(originalImagePath) ) ) throw new BadRequestException('GetImageThumbnail - original image does not exists');
        else {
            const compressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({ 
                where: { originalDirPath: this._appService.clientOriginalImagesDir, originalName: originalName },
                select: { dirPath: true, name: true }
            }) as ICompressedImageWithoutRelationFields | null;
            if ( compressedImageData ) {
                const { dirPath, name } = compressedImageData;
                const compressedImagePath: string = join(dirPath, name);

                return createReadStream(compressedImagePath);
            } else throw new ConflictException('GetImageThumbnail - compressed image does not exists');
        }
    }

    /**
        * Get temp file path for operations.
        * 
        * @param   targetFilePath File destination path.
        * @param   postfix Postfix that is added to the file name.
        * 
        * @returns Temp file path.
    */
    public getTempFilePath (targetFilePath: string, postfix = "_tmp"): string {
        const targetPathParts: ParsedPath = parse(targetFilePath);

        return targetPathParts.dir + sep + targetPathParts.name + postfix + targetPathParts.ext;
    }

    /**
        * Create dirs for original and compressed images in file system.
    */
    public async createImageDirs (): Promise<void> {
        const originalImagesDirPath: string = this._appService.clientOriginalImagesDir;
        const compressedImagesDirPath: string = this._appService.clientCompressedImagesDir;

        if ( !( await this.checkFileExists(originalImagesDirPath) ) ) await mkdir(originalImagesDirPath);
        if ( !( await this.checkFileExists(compressedImagesDirPath) ) ) await mkdir(compressedImagesDirPath);
    }

    /**
        * Check specific file is exists.
        * 
        * @param   filePath File destination path for checking.
        * 
        * @returns Logical result of checking.
    */
    public async checkFileExists (filePath: string): Promise<boolean> {
        try {
            await access(filePath, constants.F_OK);

            return true;
        } catch { 
            return false;
        }
    }

    /**
        * Find compressed image by name among already downloaded compressed images.
        * 
        * @param   adminId Current active admin id.
        * @param   imageName Compressed image name for searching.
        * @param   [originalImageName] Original image name for searching.
        * 
        * @returns Logical result of find.
    */
    public findSameAdminCompressedImage (adminId: number, imageName: string | null, originalImageName?: string): Promise<boolean>
    /**
        * Find compressed image by name among already downloaded compressed images.
        * 
        * @param   adminId Current active admin id.
        * @param   imageName Compressed image name for searching.
        * @param   originalImageName Original image name for searching.
        * @param   returnInstanceData Set `true` for return compressed image instance data.
        * 
        * @returns Compressed image instance data.
    */
    public findSameAdminCompressedImage (adminId: number, imageName: string | null, originalImageName: string, returnInstanceData: true):
    Promise<ICompressedImageWithoutRelationFields>
    public async findSameAdminCompressedImage (adminId: number, imageName: string | null, originalImageName?: string, returnInstanceData?: boolean): 
        Promise<boolean | ICompressedImageWithoutRelationFields> 
    {
        const existingCompressedImage: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({
            where: {
                adminId,
                ...( imageName !== null ? { name: imageName } : { originalName: originalImageName } )
            },
            select: { dirPath: true, name: true, photographyType: true, displayedOnGalleryPage: true }
        }) as ICompressedImageWithoutRelationFields | null;
        if ( !existingCompressedImage ) throw new ConflictException('FindSameAdminCompressedImage - compressed image does not exists');

        if ( returnInstanceData !== undefined && returnInstanceData ) return existingCompressedImage;

        return true;
    }

    /**
        * Delete image from database and file system.
        * 
        * @param   activeAdminDataId Admin id from currently request object.
        * @param   imagePath Original image path for delete.
        * 
        * @returns Logical result of delete.
    */
    public async deleteImage (activeAdminDataId: number, imagePath: string): Promise<boolean> {
        const activeClientId: number = activeAdminDataId;
        const compressedImageData: ICompressedImageWithoutRelationFields | null = await this._prisma.compressedImage.findFirst({
            where: { 
                originalName: basename(imagePath),
                adminId: activeClientId 
            } 
        });
        if ( !compressedImageData ) return false;

        const originalImagePath: string = join(compressedImageData.originalDirPath, compressedImageData.originalName);
        const originalImageTempPath: string = this.getTempFilePath(originalImagePath);

        const compressedImageCurrentPath: string = join(compressedImageData.dirPath, compressedImageData.name);
        const compressedImageTempPath: string = this.getTempFilePath(compressedImageCurrentPath);

        try {
            if ( await this.checkFileExists(originalImagePath) ) {
                await rename(originalImagePath, originalImageTempPath);
            }

            if ( await this.checkFileExists(compressedImageCurrentPath) ) {
                await rename(compressedImageCurrentPath, compressedImageTempPath);
            }

            await this._prisma.$transaction([
                this._prisma.admin.update({
                    where: { id: activeClientId },
                    data: { compressedImages: { delete: { name: compressedImageData.name } } }
                }),
                this._prisma.imagePhotographyType.updateMany({
                    where: { compressedImageName: compressedImageData.name },
                    data: { compressedImageOriginalName: null, compressedImageName: null }
                })
            ]);

            await unlink(originalImageTempPath);
            await unlink(compressedImageTempPath);
            
            return true;
        } catch {
            if ( await this.checkFileExists(originalImageTempPath) ) {
                await rename(originalImageTempPath, originalImagePath).catch(() => {});
            }
            if ( await this.checkFileExists(compressedImageTempPath) ) {
                await rename(compressedImageTempPath, compressedImageCurrentPath).catch(() => {});
            }

            return false;
        }
    }
}