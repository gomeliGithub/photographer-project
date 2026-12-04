import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { QueueEvents } from 'bullmq';
import type { Job, JobProgress, Queue } from 'bullmq';

import { rename, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { EOL } from 'node:os';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';
import { ImageControlService } from '@/src/common-entities/image-control/image-control.service';

import type { IFailedJobData, IImageCompressionJobCompletedData, IImageCompressionJobData } from '@photographer-project/types';

@Injectable()
export class ImageEventsListener implements OnModuleInit, OnModuleDestroy {
    constructor (
        @InjectQueue('image-compression') private readonly _imageQueue: Queue,

        private readonly _prisma: PrismaService,
        private readonly _appService: AppService,
        private readonly _imageControlService: ImageControlService
    ) {}

    private _queueEvents: QueueEvents;

    /**
        * Create connection and subscribing to BullMQ 'image-compression' queue events.
    */
    onModuleInit (): void {
        this._queueEvents = new QueueEvents('image-compression', {
            connection: this._imageQueue.opts.connection
        });

        this._queueEvents.on('completed', async ({ jobId, returnvalue }: { jobId: string, returnvalue: string }) => {
            try {
                const parsedReturnvalue: IImageCompressionJobCompletedData = JSON.parse(returnvalue);
                const { activeClientId, outputTempFilePath, updateImageData } = parsedReturnvalue;
                const { dirPath, name } = updateImageData;

                await this._prisma.admin.update({
                    data: { 
                        compressedImages: { 
                            create: {
                                ...updateImageData
                            }
                        }
                    },
                    where: { 
                        id: activeClientId,
                    }
                });

                const outputImagePath: string = join(dirPath, name);
                await rename(outputTempFilePath, outputImagePath);
                
                await this._appService.logLineAsync(`BullMQ task compression image ${ jobId } for ${ updateImageData.originalName } image is completed`, false, 'bullmq');
            } catch ( err ) {
                // const job: Job<IImageCompressionJobCompletedData | undefined, any, string, JobProgress> | undefined
                const job: Job<IImageCompressionJobData, IImageCompressionJobCompletedData, string, JobProgress> | undefined = await this._imageQueue.getJob(jobId);
                // const originalName: string | undefined = job?.data?.updateImageData.originalName;
                const originalName: string | undefined = job?.data.imageData.updateImageData.originalName;

                const failedJobData: IFailedJobData | null = await this._getFailedJobData(jobId);
                if ( failedJobData ) await this._clearFailedCompressionData(failedJobData);

                await this._appService.logLineAsync(
                    `BullMQ task compression image ${ jobId } ${ originalName ? 'for ' + originalName : '' } processing error. Reason:${ EOL }${ err }`, 
                    true, 'bullmq'
                );
            }
        });

        this._queueEvents.on('failed', async ({ jobId, failedReason }) => {
            const failedJobData: IFailedJobData | null = await this._getFailedJobData(jobId);
            if ( failedJobData ) await this._clearFailedCompressionData(failedJobData);

            await this._appService.logLineAsync(`BullMQ task compression image ${ jobId } is failed. Reason: ${ failedReason }`, true, 'bullmq');
        });
    }

    /**
        * Delete original or/and compressed image from the file system, and if necessary remove that image data from database.
        * 
        * @param   failedJobData BullMQ job data, during the execution of which an error occurred.
    */
    private async _clearFailedCompressionData (failedJobData: IFailedJobData): Promise<void> {
        const { dirPath: compressedImageDirPath, name: compressedImageName, originalDirPath, originalName, activeClientId } = failedJobData;
        const compressedImagePath: string = join(compressedImageDirPath, compressedImageName);
        const originalImagePath: string = join(originalDirPath, originalName);

        const compressedImageIsExists: boolean = await this._imageControlService.checkFileExists(compressedImagePath);
        if ( compressedImageIsExists ) await unlink(compressedImagePath);
        const originalImageIsExists: boolean = await this._imageControlService.checkFileExists(originalImagePath);
        if ( originalImageIsExists ) await unlink(originalImagePath);
        
        const compressedImageDataIsExists: boolean = await this._imageControlService.findSameAdminCompressedImage(activeClientId as number, compressedImageName);
        if ( compressedImageDataIsExists ) {
            await this._prisma.admin.update({
                where: { id: activeClientId },
                data: { 
                    compressedImages: { 
                        delete: { name: compressedImageName }
                    } 
                }
            });
        }
    }

    /**
        * Get BullMQ job data, during the execution of which an error occurred.
        * 
        * @param   jobId BullMQ job id, during the execution of which an error occurred.
        * 
        * @returns Failed job data or null.
    */
    private async _getFailedJobData (jobId: string): Promise<IFailedJobData | null> {
        // const job: Job<IImageCompressionJobCompletedData | undefined, any, string, JobProgress> | undefined
        const job: Job<IImageCompressionJobData, IImageCompressionJobCompletedData, string, JobProgress> | undefined = await this._imageQueue.getJob(jobId);
        // const jobData: IImageCompressionJobCompletedData | undefined = job?.data;
        const jobData: IImageCompressionJobCompletedData | undefined = job?.data.imageData;

        if ( jobData ) {
            const { activeClientId, updateImageData } = jobData;
            const { dirPath, name, originalDirPath, originalName } = updateImageData;

            return { activeClientId, name, dirPath, originalDirPath, originalName };
        }

        return null;
    }

    /**
        * Close connection with BullMQ 'image-compression' queue.
    */
    async onModuleDestroy (): Promise<void> {
        await this._queueEvents.close();
    }
}