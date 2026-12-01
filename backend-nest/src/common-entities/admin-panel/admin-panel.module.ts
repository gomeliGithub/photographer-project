import { Module } from '@nestjs/common';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AdminPanelController } from './admin-panel.controller';

import { AppService } from '@/src/app.service';
import { AdminPanelService } from './admin-panel.service';
import { CronTasksService } from '@/src/services/cron-tasks/cron-tasks.service';

@Module({
    imports: [ PrismaModule ],
    providers: [ AppService, AdminPanelService, CronTasksService ],
    controllers: [ AdminPanelController ],
    exports: [ AdminPanelService ]
})
export class AdminPanelModule {}