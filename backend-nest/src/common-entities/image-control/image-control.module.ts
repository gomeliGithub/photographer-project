import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { join } from 'node:path';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AppService } from '@/src/app.service';
import { ImageControlService } from './image-control.service';
import { ImageEventsListener } from './listeners/image-events-listener';

@Module({
    imports: [ PrismaModule,
        BullModule.registerQueue({
            name: 'image-compression',
            processors: [
                {
                    path: join(__dirname, 'workers', 'image-compression.worker.js'),
                    concurrency: 2,
                    useWorkerThreads: true
                }
            ]
        })
    ],
    providers: [ AppService, ImageControlService, ImageEventsListener ],
    exports: [ ImageControlService ]
})
export class ImageControlModule { }