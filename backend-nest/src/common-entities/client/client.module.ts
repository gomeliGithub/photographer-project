import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { PrismaModule } from '@/src/common-entities/prisma/prisma.module';

import { AppService } from '@/src/app.service';
import { ClientService } from './client.service';
import { JwtControlService } from '@/src/common-entities/auth/services/jwt-control/jwt-control.service';
import { MailService } from '@/src/services/mail/mail.service';

import { ClientController } from './client.controller';

import { createRabbitMQProviderOptions, RabbitMQQueue, RabbitMQRoutingKey } from '@/src/common-entities/rabbitmq/rabbitmq.config.options';

@Module({
    imports: [ PrismaModule ],
    providers: [ JwtService, AppService, ClientService, JwtControlService, MailService, 
        createRabbitMQProviderOptions(RabbitMQQueue.EMAIL, RabbitMQRoutingKey.EMAIL, 'RABBITMQ_EMAIL_SERVICE')
    ],
    controllers: [ ClientController ],
    exports: [ ClientService ]
})
export class ClientModule {}