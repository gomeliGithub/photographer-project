import { Injectable } from '@nestjs/common';
import { Ctx, MessagePattern, Payload, } from '@nestjs/microservices';
import type { RmqContext } from '@nestjs/microservices';
import type { Message, Channel, XDeath } from 'amqplib';

import { MailService } from '@/src/services/mail/mail.service';

import { RabbitMQRoutingKey } from '../rabbitmq.config.options';

import type { IEmailMessagePayload } from '@photographer-project/types';

@Injectable()
export class RabbitMQService {
    constructor (private readonly _mailService: MailService) {}

    private readonly _maxRetries: number = 3;
    
    @MessagePattern(RabbitMQRoutingKey.EMAIL)
    public async handleSendEmailMessage (@Payload() data: IEmailMessagePayload, @Ctx() context: RmqContext): Promise<void> {
        const channel: Channel = context.getChannelRef();
        const originalMessage: Message = context.getMessage() as Message;

        try {
            await this._mailService.sendEmail(data.recipientEmail, data.subject, data.bodyText);

            channel.ack(originalMessage);
        } catch {
            const xDeath: XDeath[] | undefined = originalMessage.properties.headers?.['x-death'];
            const retryCount: number = Array.isArray(xDeath) && xDeath.length > 0 ? xDeath[0].count : 0;

            if ( retryCount < this._maxRetries ) {
                channel.nack(originalMessage, false, false);
            } else {
                channel.publish(
                    'common-dlx',
                    `${ RabbitMQRoutingKey.EMAIL }.dlq`,
                    originalMessage.content,
                    { 
                        persistent: true, 
                        headers: originalMessage.properties.headers 
                    }
                );

                channel.ack(originalMessage);
            }
        }
    }
}