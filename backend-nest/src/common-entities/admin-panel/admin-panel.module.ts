import { Module } from '@nestjs/common';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AdminPanelController } from './admin-panel.controller';

import { AppService } from '@/src/app.service';
import { AdminPanelService } from '../services/admin-panel/admin-panel.service';
import { ValidateClientRequestsService } from '../services/validate-client-requests/validate-client-requests.service';
import { CronTasksService } from '@/src/services/cron-tasks/cron-tasks.service';

@Module({
    imports: [ PrismaModule ],
    providers: [ AppService, AdminPanelService, ValidateClientRequestsService, CronTasksService ],
    controllers: [ AdminPanelController ],
    exports: [ AdminPanelService ]
})
export class AdminPanelModule {}