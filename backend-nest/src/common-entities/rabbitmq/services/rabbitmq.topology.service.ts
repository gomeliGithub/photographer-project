import { Injectable, OnModuleInit } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as amqp from 'amqplib';
import type { Channel, ChannelModel } from "amqplib";

import { AppService } from "@/src/app.service";

import { RabbitMQQueue, RabbitMQRoutingKey } from "../rabbitmq.config.options";

@Injectable()
export class RabbitMQTopologyService implements OnModuleInit {
    constructor (
        private readonly _configService: ConfigService,
        private readonly _appService: AppService
    ) {}

    async onModuleInit (): Promise<void> {
        await this.executeWithChannel(async (channel: Channel) => {
            await this._setupEmailQueues(channel);
        });

        await this._appService.logLineAsync('RabbitMQ topology successfully initialized', false, 'rabbitmq');
    }

    /**
        * Create RabbitMQ common and retry exchange, queue.
        * 
        * @param   channel Connection channel inside RabbitMQ connection.
    */
    private async _setupEmailQueues (channel: Channel): Promise<void> {
        const queue = RabbitMQQueue.EMAIL;
        const routingKey = RabbitMQRoutingKey.EMAIL;

        await channel.assertExchange('common-retry-exchange', 'direct', { durable: true });
        await channel.assertQueue(`${ queue }.retry`, {
            durable: true,
            arguments: {
                'x-message-ttl': 10000,
                'x-dead-letter-exchange': 'common-exchange',
                'x-dead-letter-routing-key': routingKey,
            },
        });
        await channel.bindQueue(`${ queue }.retry`, 'common-retry-exchange', `${ routingKey }.retry`);

        await channel.assertExchange('common-dlx', 'direct', { durable: true });
        await channel.assertQueue(`${ queue }.dlq`, { durable: true });
        await channel.bindQueue(`${ queue }.dlq`, 'common-dlx', `${ routingKey }.dlq`);
    }

    /**
        * Connecting to RabbitMQ server and execute async arrow function from parameters.
        * 
        * @param   channel Async arrow function with command.
    */
    public async executeWithChannel<T> (work: (channel: Channel) => Promise<T>): Promise<T> {
        const urls: string[] = this._configService.getOrThrow<string>('RABBITMQ_URLS').split(',');

        for ( const url of urls ) {
            try {
                const connection: ChannelModel = await amqp.connect(url.trim());
                const channel: Channel = await connection.createChannel();

                try {
                    return await work(channel);
                } finally {
                    await channel.close();
                    await connection.close();
                }
            } catch {
                await this._appService.logLineAsync(`Node ${ url.trim() } is unreachable; trying the next one...`, false, 'rabbitmq');
            }
        }

        throw new Error('Failed to connect to any RabbitMQ node');
    }
}