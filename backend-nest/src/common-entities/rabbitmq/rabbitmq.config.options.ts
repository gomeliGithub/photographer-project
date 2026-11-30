import type { Provider } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ClientProxyFactory, Transport } from "@nestjs/microservices";
import type { MicroserviceOptions, RmqOptions } from "@nestjs/microservices";

export enum RabbitMQQueue {
    EMAIL = 'email-queue',
    // IMAGE_PROCESSING = 'image-processing-queue'
}

export enum RabbitMQRoutingKey {
    EMAIL = 'email-key',
    // IMAGE_PROCESSING = 'image-processing-key'
}

export function createRabbitMQConfigOptions (queueName: RabbitMQQueue, routingKey: RabbitMQRoutingKey, configService?: ConfigService): MicroserviceOptions {
    const rabbitMQ_URLS: string = configService ? configService.getOrThrow<string>('RABBITMQ_URLS') : process.env['RABBITMQ_URLS']!;

    return {
        transport: Transport.RMQ,
        options: {
            urls: [ ...rabbitMQ_URLS.split(',') ],
            queue: queueName,
            exchange: 'common-exchange',
            routingKey,
            noAck: false,
            queueOptions: {
                durable: true,
                arguments: {
                    'x-queue-type': 'quorum',
                    'x-dead-letter-exchange': 'common-retry-exchange',
                    'x-dead-letter-routing-key': `${ routingKey }.retry`,
                }
            },
            persistent: true,
            wildcards: false,
            exchangeType: 'direct'
        }
    }
}

export function createRabbitMQProviderOptions (queueName: RabbitMQQueue, routingKey: RabbitMQRoutingKey, providerKey: string): Provider {
    return {
        provide: providerKey,
        useFactory: (configService: ConfigService) => {
            return ClientProxyFactory.create(createRabbitMQConfigOptions(queueName, routingKey, configService) as RmqOptions);
        },
        inject: [ ConfigService ]
    }
}