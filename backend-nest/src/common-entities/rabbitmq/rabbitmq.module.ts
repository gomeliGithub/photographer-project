import { Module } from '@nestjs/common';

import { RabbitMQService } from './services/rabbitmq.service';
import { RabbitMQTopologyService } from './services/rabbitmq.topology.service';
import { MailService } from '@/src/common-entities/admin-panel/services/mail/mail.service';

@Module({
    providers: [ RabbitMQService, RabbitMQTopologyService, MailService ]
})
export class RabbitMQModule {}