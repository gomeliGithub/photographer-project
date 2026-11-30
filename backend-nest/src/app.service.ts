import { LazyModuleLoader } from '@nestjs/core';
import { Injectable } from '@nestjs/common';
import type { DynamicModule, Type } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import fsPromises from 'node:fs/promises';
import { join } from 'node:path';
import { EOL } from 'node:os';

import ms from 'ms';
import type { StringValue } from 'ms';

import { AdminPanelModule } from './modules/admin-panel.module';
import { ClientModule } from './modules/client.module';
import { ImageControlModule } from '@/src/common-entities/image-control/image-control.module';
import { AuthModule } from '@/src/common-entities/auth/auth.module';

import { AdminPanelService } from './services/admin-panel/admin-panel.service';
import { ClientService } from './common-entities/client/client.service';
import { ImageControlService } from './services/image-control/image-control.service';
import { AuthService } from '@/src/common-entities/auth/services/auth/auth.service';
import { JwtControlService } from '@/src/common-entities/auth/services/jwt-control/jwt-control.service';
import { WebSocketService } from './services/web-socket/web-socket.service';

import type { ICookieSerializeOptions } from '@photographer-project/types';

const NODE_ENV: string = process.env['NODE_ENV'] as string;

@Injectable()
export class AppService {
    public promisesCache: { [ x: string ]: { pendingPromises: Promise<any>[], count: number } } = { };
    public adminPanelImageOperationKeys: string[] = [ 'deleteImage', 'resizeImageThumbnail', 'changeImageDisplayTargetRename', 'changeImageData', 'setPhotographyTypeImageUnlink', 'setPhotographyTypeImageCopy' ];
    
    constructor (
        private readonly _lazyModuleLoader: LazyModuleLoader,
        private readonly _configService: ConfigService
    ) { }

    public staticFilesDirPath: string = join(process.cwd(), '../frontend-angular', 'dist', 'frontend-angular', 'browser', 'assets');

    public serverLogFilePath: string = join(process.cwd(),'logs', '_server.log');
    public serverErrorFilePath: string = join(process.cwd(), 'logs', '_serverError.log');
    public httpLogFilePath: string = join(process.cwd(), 'logs', '_httpServer.log');
    public httpErrorLogFilePath: string = join(process.cwd(), 'logs', '_httpErrorServer.log');
    public webSocketLogFilePath: string = join(process.cwd(), 'logs', '_webSocketServer.log');
    public webSocketErrorLogFilePath: string = join(process.cwd(), 'logs', '_webSocketErrorServer.log');
    public bullmqLogFilePath: string = join(process.cwd(), 'logs', '_bullmq.log');
    public bullmqErrorLogFilePath: string = join(process.cwd(), 'logs', '_bullmqError.log');
    public rabbitmqLogFilePath: string = join(process.cwd(), 'logs', '_rabbitmq.log');
    public rabbitmqErrorLogFilePath: string = join(process.cwd(), 'logs', '_rabbitmqError.log');

    public cookieSerializeOptions: ICookieSerializeOptions = {
        httpOnly: true,
        maxAge: ms(process.env['COOKIE_MAXAGE_TIME'] as StringValue),
        sameSite: NODE_ENV === 'production' ? 'strict' : 'none',
        secure: NODE_ENV === 'production' ? true : false,
        priority: 'high',
        signed: true
    }

    public clientOriginalImagesDir: string = join(process.cwd(), 'files', 'originalImages');
    public clientCompressedImagesDir: string = join(process.cwd(), 'files', 'compressedImages');

    public supportedImageFileTypes: string[] = [ 'image/jpg', 'image/jpeg', 'image/png' ]; // [ 'jpg', 'png', 'webp', 'avif', 'gif', 'svg', 'tiff' 
    
    /**
        * Add and delete promises in cache.
        * 
        * @param   key Key of group pending promises.
        * @param   promise New pending promise.
        * 
        * @returns Done pending promise.
    */
    public async managePromisesCache (key: string, promise: Promise<any>): Promise<any> {
        if ( this.adminPanelImageOperationKeys.includes(key) ) {
            if ( !this.promisesCache[key] ) {
                this.promisesCache[key] = { 
                    pendingPromises: [],
                    count: 0
                }
            }

            if ( this.promisesCache[key].count <= 3 ) {
                const pendingPromise: Promise<any> = promise;

                this.promisesCache[key].pendingPromises.push(pendingPromise);
                this.promisesCache[key].count = this.promisesCache[key].count += 1;

                await pendingPromise;

                this.promisesCache[key].pendingPromises = this.promisesCache[key].pendingPromises.filter((_, index) => {
                    return index !== this.promisesCache[key].count - 1;
                });

                this.promisesCache[key].count = this.promisesCache[key].count -= 1;

                return pendingPromise;
            } else {
                const firstPendingPromise: Promise<any> = this.promisesCache[key].pendingPromises[this.promisesCache[key].count - 1];

                await firstPendingPromise;

                await this.managePromisesCache(key, promise);
            }
        }
    }

    /**
        * Write log line in file.
        * 
        * @param logLine Log line for write.
        * @param error Write to error log.
        * @param logType Log type.
    */
    public async logLineAsync (logLine: string, error: boolean, logType: 'server' | 'http' | 'webSocket' | 'rabbitmq' | 'bullmq'): Promise<void> {
        const logDate: Date = new Date();

        const time: string = logDate.toLocaleDateString() + ' ' + logDate.toLocaleTimeString();
        const fullLogLine: string = time + " " + logLine.concat(`${ this._configService.getOrThrow<string>('SERVER_DOMAIN') } [${ this._configService.getOrThrow<string>('SERVER_API_PORT') }]  [${ logType.toUpperCase() }]`);

        let logFilePath: string | null = null;

        switch ( logType ) {
            case 'server': { logFilePath = !error ? this.serverLogFilePath : this.serverErrorFilePath; break; }
            case 'http': { logFilePath = !error ? this.httpLogFilePath : this.httpErrorLogFilePath; break; }
            case 'webSocket': { logFilePath = !error ? this.webSocketLogFilePath : this.webSocketErrorLogFilePath; break; }
            case 'rabbitmq': { logFilePath = !error ? this.rabbitmqLogFilePath : this.rabbitmqErrorLogFilePath; break; }
            case 'bullmq': { logFilePath = !error ? this.bullmqLogFilePath : this.bullmqErrorLogFilePath; break; }
        }
        
        
        // eslint-disable-next-line no-console
        if ( !error ) console.info(fullLogLine);
        // eslint-disable-next-line no-console
        else console.error(fullLogLine);

        try {
            await fsPromises.writeFile(logFilePath, fullLogLine + EOL, { flag: 'a' });
        } catch {
            throw new Error();
        }
    }

    /**
        * Lazy load service.
        *
        * @param   module   Module contains service.
        * @param   service  Service for load.
        * 
        * @returns Service reference.
    */
    public async getServiceRef ( module: typeof AdminPanelModule, service: typeof AdminPanelService ): Promise<AdminPanelService>
    public async getServiceRef ( module: typeof ClientModule, service: typeof ClientService ): Promise<ClientService>
    public async getServiceRef ( module: typeof ImageControlModule, service: typeof ImageControlService ): Promise<ImageControlService>
    public async getServiceRef ( module: typeof AuthModule, service: typeof AuthModule ): Promise<AuthService>
    public async getServiceRef ( module: typeof AuthModule, service: typeof JwtControlService ): Promise<JwtControlService>
    public async getServiceRef ( module: DynamicModule | Type<unknown> | typeof WebSocketService, service: string | symbol | Type<any> ): Promise<AdminPanelService | ClientService | ImageControlService | AuthService | JwtControlService | WebSocketService> {
        const moduleRef = await this._lazyModuleLoader.load(() => module);
        const serviceRef: AdminPanelService | ClientService | ImageControlService | AuthService | JwtControlService = moduleRef.get(service);

        return serviceRef;
    }
}