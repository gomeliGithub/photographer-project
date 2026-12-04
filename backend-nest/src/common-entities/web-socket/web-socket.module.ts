import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebSocketServer } from 'ws';

import { WebSocketService } from './web-socket.service';
import { AppService } from '@/src/app.service';

@Module({
    providers: [
        WebSocketService,
        {
            provide: 'WS_SERVER',
            useFactory: async (configService: ConfigService, appService: AppService) => {
                const webSocketServerPort: number = parseInt(configService.getOrThrow<string>('WEBSOCKETSERVER_PORT'), 10);
                await appService.logLineAsync(`Socket server running on port ${ webSocketServerPort }`, false, 'server');

                return new WebSocketServer({ port: webSocketServerPort });
            },
            inject: [ ConfigService, AppService ]
        }
    ]
})
export class WebSocketModule {}