import { Injectable } from "@nestjs/common";
import type { Channel } from "amqplib";

import { RabbitMQTopologyService } from "./rabbitmq.topology.service";
import { AppService } from "@/src/app.service";

import { RabbitMQQueue, RabbitMQRoutingKey } from "../rabbitmq.config.options";

@Injectable()
export class RabbitMQRecoveryService {
    constructor (
        private readonly _rabbitMQTopologyService: RabbitMQTopologyService,
        private readonly _appService: AppService
    ) {}

    /**
        * Return message from RabbitMQ email dead letter queue 'email-queue.dlq' to 'common-exchange' exchange.
        * 
        * @param   request Currently request object.
        * 
        * @returns Count of requeued message.
    */
    public async requeueEmailDlq (): Promise<number> {
        return this._rabbitMQTopologyService.executeWithChannel(async (channel: Channel) => {
            const dlqName: string = `${ RabbitMQQueue.EMAIL }.dlq`;
            let requeuedCount: number = 0;

            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            while ( true ) {
                const message = await channel.get(dlqName, { noAck: false });
                if ( !message ) break;

                channel.publish(
                    'common-exchange',
                    RabbitMQRoutingKey.EMAIL,
                    message.content,
                    { 
                        persistent: true, 
                        headers: {} 
                    }
                );

                channel.ack(message);

                requeuedCount++;
            }

            await this._appService.logLineAsync(`RequeueEmailDlq - ${ requeuedCount } messages successfully returned in 'common-exchange' with ${ RabbitMQRoutingKey.EMAIL } key from ${ dlqName } queue`, false, 'rabbitmq');

            return requeuedCount;
        });
    }
}