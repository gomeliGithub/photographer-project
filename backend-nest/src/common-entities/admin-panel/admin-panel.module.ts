import { Module } from '@nestjs/common';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AdminPanelController } from './admin-panel.controller';

import { AppService } from '@/src/app.service';
import { AdminPanelService } from './services/admin-panel/admin-panel.service';
import { CronTasksService } from './services/cron-tasks/cron-tasks.service';
import { MailService } from './services/mail/mail.service';

@Module({
    imports: [ PrismaModule ],
    providers: [ AppService, AdminPanelService, CronTasksService, MailService ],
    controllers: [ AdminPanelController ],
    exports: [ AdminPanelService, MailService ]
})
export class AdminPanelModule {}