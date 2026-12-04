import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { OPEN, CLOSED, WebSocketServer } from 'ws';
import type { RawData, WebSocket } from 'ws';

import { createReadStream, createWriteStream } from 'node:fs';
import type { ReadStream, WriteStream, Stats } from 'node:fs';
import { unlink, lstat } from 'node:fs/promises';
import { join } from 'node:path';
import type { IncomingMessage } from 'node:http';

import { fileTypeFromBuffer } from 'file-type';
import type { FileTypeResult } from 'file-type';

import { ImageControlModule } from '@/src/common-entities/image-control/image-control.module';

import { PrismaService } from '@/src/common-entities/prisma/prisma.service';
import { AppService } from '@/src/app.service';
import { ImageControlService } from '@/src/common-entities/image-control/image-control.service';

import { validateDisplayType, validatePhotographyType, validateTextOption } from '../admin-panel/utils/validate.util';

import type { ICurrentAdminImageData, IPercentUploadedOptions, IWSMessage, IWebSocketClient } from '@photographer-project/types';

@Injectable()
export class WebSocketService implements OnModuleInit, OnModuleDestroy {
    private _clientOriginalImagesDir: string;
    private _clientCompressedImagesDir: string;

    private _webSocketClients: IWebSocketClient[] = [];

    private _commonInterval: NodeJS.Timeout;
    private _timer: number = 0;

    constructor (
        private readonly _prisma: PrismaService,
        
        private readonly _appService: AppService,
        
        @Inject('WS_SERVER') private _socketServer: WebSocketServer
    ) {
        this._clientOriginalImagesDir = this._appService.clientOriginalImagesDir;
        this._clientCompressedImagesDir = this._appService.clientCompressedImagesDir;

        _socketServer.on('connection', ( connection, req ) => void this._handleSockerServerConnection(connection, req));
    }

    onModuleInit (): void {
        this._commonInterval = setInterval(() => void this._handleCommonTimeInterval(), 5000);
    }

    async onModuleDestroy (): Promise<void> {
        // eslint-disable-next-line no-console
        console.log('WebSocket server shutting down...');

        clearInterval(this._commonInterval);

        for ( const client of this._webSocketClients ) {
            const { connection } = client;
            if ( connection && connection.readyState === OPEN ) connection.close(1001, 'Server shutting down');
        }

        const forceCloseTimer = setTimeout(() => this._handleForceCloseWebSocketClientConnectionTimeout(), 3000).unref();

        await new Promise<void>(( resolve, reject ) => {
            this._socketServer.close(err => {
                clearTimeout(forceCloseTimer);

                if ( err ) {
                    // eslint-disable-next-line no-console
                    console.error('Failed to close WebSocket server', err);

                    return reject(err);
                }

                // eslint-disable-next-line no-console
                console.log('WebSocket server closed');

                resolve();
            });
        });
    }

    private async _handleCommonTimeInterval (): Promise<void> {
        this._timer++;

        const now: number = Date.now();

        try {
            for ( const client of this._webSocketClients ) {
                const { _id, lastkeepalive, connection } = client;

                if ( ( now - lastkeepalive ) > 10000 ) return await this._closeConnection(_id, true, 'WebSocket');
                else if ( connection ) {
                    const message: IWSMessage = this._createMessage('timer', 'timer= ' + this._timer);
                    connection.send(JSON.stringify(message));
                }
            }
        } catch {
            await this._appService.logLineAsync(`WebSocket error`, true, 'webSocket');

            return;
        }
    }

    private _handleForceCloseWebSocketClientConnectionTimeout (): void {
        for ( const client of this._webSocketClients ) {
            const { connection } = client;
            if ( connection && connection.readyState !== CLOSED ) connection.terminate();
        }
    }

    private async _handleSockerServerConnection (connection: WebSocket, req: IncomingMessage): Promise<void> {
        const urlParts: string[] = req.url!.split('?');
        const firstURLPart: string[] = urlParts[0].split('/');
        const secondURLPart: string = decodeURIComponent(urlParts[1]);
        const webSocketClientId: number = parseFloat(firstURLPart[firstURLPart.length - 1].substring(2));
        const JSONCurrentAdminImageData: string = secondURLPart;

        if ( isNaN(webSocketClientId) ) {
            connection.terminate();

            return;
        }

        let parsedJSONCurrentAdminImageData: ICurrentAdminImageData | null = null;

        try {
            parsedJSONCurrentAdminImageData = JSON.parse(JSONCurrentAdminImageData);
            const { imageMeta, currentAdminData, imageAdditionalData } = parsedJSONCurrentAdminImageData!;

            // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
            if ( !currentAdminData || !imageAdditionalData ) throw new Error();

            const { id, login } = currentAdminData;
            if ( !id || !login ) throw new Error();

            const { photographyType, displayType, description } = imageAdditionalData;

            validatePhotographyType(photographyType, '');
            validateDisplayType(displayType, '');
            validateTextOption(description, 50, '');

            if ( Object.keys(imageMeta).some(key => key in [ 'name', 'size', 'type' ]) ) throw new Error();
        } catch {
            return await this._closeConnection(webSocketClientId, true, 'WebSocket');
        }

        const currentWebSocketClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
        if ( currentWebSocketClient ) {
            connection.send(JSON.stringify(this._createMessage('uploadImage', 'ERROR')));
            connection.terminate();

            await this._appService.logLineAsync(
                `WebSocketClientId --- ${ webSocketClientId }, login --- -. Websocket error`,
                true, 'webSocket'
            );

            return;
        }

        const { imageMeta, currentAdminData, imageAdditionalData } = parsedJSONCurrentAdminImageData!;
        const { name, size } = imageMeta;
        const { id, login } = currentAdminData;
                
        const newOriginalImagePath: string = join(this._clientOriginalImagesDir, name!);
    
        this._webSocketClients.push({
            _id: webSocketClientId,
            activeAdminId: id,
            activeAdminLogin: login,
            activeWriteStream: null,
            currentChunkNumber: 0,
            uploadedSize: 0,
            imageMetaName: name!,
            imageMetaSize: size!,
            imagePath: newOriginalImagePath,
            lastkeepalive: Date.now(),
            connection: null,
            imageAdditionalData: imageAdditionalData,
            compressImageIsDone: false,
            cancelUploadImageMessageIsReceived: false
        });

        const newWebSocketClient: IWebSocketClient = this._webSocketClients.find(client => client._id === webSocketClientId)!;
        const { imagePath, activeAdminLogin } = newWebSocketClient;

        const checkActiveWebSocketClientsCountResult: boolean = this._checkActiveWebSocketClientsCount();
        if ( !checkActiveWebSocketClientsCountResult ) {
            await this._closeConnection(webSocketClientId, true, 'WebSocket');
            
            return;
        }

        const writeStream: WriteStream = createWriteStream(imagePath);
        writeStream.on('error', () => void this._closeConnection(webSocketClientId, true, 'Stream'));
        writeStream.on('finish', () => void this._handleWriteStreamFinish(webSocketClientId, newWebSocketClient));

        newWebSocketClient.activeWriteStream = writeStream;
        newWebSocketClient.connection = connection;

        await this._appService.logLineAsync(
            `New connection established. 
            WebSocketClientId --- ${ webSocketClientId }, login --- ${ activeAdminLogin }`,
            false, 'webSocket'
        );

        connection.on('message', ( data, isBinary ) => {
            const currentWebSocketClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
            if ( currentWebSocketClient ) void this._connectionOnMessageHandler(currentWebSocketClient, webSocketClientId, data, isBinary);
        });

        connection.on('close', () => {
            const currentWebSocketClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
            if ( currentWebSocketClient ) {
                const { uploadedSize, imageMetaSize } = currentWebSocketClient;
                if ( uploadedSize < imageMetaSize ) {
                    void this._closeConnection(currentWebSocketClient._id);
                }
            }
        });

        connection.on('error', () => {
            const currentWebSocketClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
            if ( currentWebSocketClient ) void this._closeConnection(currentWebSocketClient._id, true, 'WebSocket');
        });

        const readyMessage: IWSMessage = this._createMessage('info', 'Ready');
        newWebSocketClient.connection.send(JSON.stringify(readyMessage));
    }

    private async _handleWriteStreamFinish (webSocketClientId: number, newWebSocketClient: IWebSocketClient): Promise<void> {
        const { _id, imageMetaName, imageMetaSize, imagePath } = newWebSocketClient;

        const currentWebSockeClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
        if ( currentWebSockeClient ) {
            const { activeAdminLogin, activeAdminId, uploadedSize, imageAdditionalData, connection } = currentWebSockeClient;

            await this._appService.logLineAsync(
                `WebSocketClientId --- ${ webSocketClientId }, login --- ${ activeAdminLogin }. 
                All chunks writed, overall size --> ${ uploadedSize }. Image ${ imageMetaName } uploaded`, 
                false, 'webSocket'
            );

            const imageControlServiceRef: ImageControlService = await this._appService.getServiceRef(ImageControlModule, ImageControlService);
            await imageControlServiceRef.compressImage(activeAdminId, {
                originalImagePath: imagePath,
                outputDirPath: this._clientCompressedImagesDir,
                originalImageSize: imageMetaSize, 
                imageAdditionalData
            });

            const successMessage: IWSMessage = this._createMessage('uploadImage', 'FINISH', { 
                uploadedSize, 
                imageMetaSize: imageMetaSize
            });

            connection?.send(JSON.stringify(successMessage));

            await this._closeConnection(_id);
        }
    }

    /**
        * Message from webSocket client handler function.
        * 
        * @param currentWebSocketClient Current webSocket client data.
        * @param webSocketClientId WebSocket client id from connection URL.
        * @param data Data from webSocket client.
        * @param isBinary Data is binary.
    */
    private async _connectionOnMessageHandler (currentWebSocketClient: IWebSocketClient, webSocketClientId: number, data: RawData, isBinary: boolean): Promise<void> {
        const { _id, cancelUploadImageMessageIsReceived, connection, activeWriteStream, uploadedSize, imageMetaName, imageMetaSize, activeAdminLogin } = currentWebSocketClient;
        
        if ( cancelUploadImageMessageIsReceived ) {
            const warningMessage: IWSMessage = this._createMessage('uploadImage', 'PENDING');
            connection?.send(JSON.stringify(warningMessage));

            await this._closeConnection(_id, true, 'WebSocket');
        } else {
            const now: number = Date.now();
            currentWebSocketClient.lastkeepalive = now;

            if ( isBinary ) {
                if ( connection ) {
                    const fileData: Buffer = <Buffer>data;

                    if ( uploadedSize === 0 ) await this._appService.logLineAsync(
                        `WebSocketClientId --- ${ webSocketClientId }, 
                        login --- ${ activeAdminLogin }. 
                        Upload file ${ imageMetaName }, size --- ${ imageMetaSize } is started`, 
                        false, 'webSocket'
                    );

                    if ( uploadedSize > 4100  ) {
                        const typeValidationResult: boolean = await this._imageTypeValidate(currentWebSocketClient);
                        if ( !typeValidationResult ) {
                            await this._closeConnection(_id, true, 'Stream');

                            return;
                        }
                    }

                    activeWriteStream?.write(fileData, () => {
                        currentWebSocketClient.uploadedSize += fileData.length;

                        void this._handleWriteStreamWrite(currentWebSocketClient, webSocketClientId, fileData.length);
                    });
                }
            } else {
                if ( data.toString() === "KEEP_ME_ALIVE" ) {
                    return;
                }

                if ( data.toString() === "CANCEL_UPLOAD" ) {
                    currentWebSocketClient.cancelUploadImageMessageIsReceived = true;

                    await this._closeConnection(_id, true, 'Cancel');
                }
            }
        }
    }

    private async _handleWriteStreamWrite (currentWebSocketClient: IWebSocketClient, webSocketClientId: number, currentChunkSize: number): Promise<void> {
        const { uploadedSize, imageMetaSize, activeAdminLogin, currentChunkNumber, activeWriteStream, connection } = currentWebSocketClient;

        const message: IWSMessage = this._createMessage('uploadImage', 'SUCCESS', { uploadedSize, imageMetaSize });

        await this._appService.logLineAsync(
            `WebSocketClientId --- ${ webSocketClientId }, 
            login --- ${ activeAdminLogin }.
            Chunk ${ currentChunkNumber } writed, size --> ${ currentChunkSize }`, 
            false, 'webSocket'
        );

        currentWebSocketClient.currentChunkNumber += 1;
        if ( uploadedSize === imageMetaSize ) activeWriteStream?.end();
        else connection?.send(JSON.stringify(message));
    }

    /**
        * Close webSocket connection.
        * 
        * @param webSocketClientId WebSocket client id from connection URL.
        * @param isError Set `true` for close connection with error.
        * @param errorType Connection error type.
    */
    private async _closeConnection (webSocketClientId: number, isError = false, errorType?: 'WebSocket' | 'Stream' | 'Cancel' | 'CompressImage'): Promise<void> {
        const currentClient: IWebSocketClient | undefined = this._webSocketClients.find(client => client._id === webSocketClientId);
        if ( currentClient ) {
            const { _id, connection, imagePath, imageMetaSize, activeWriteStream, activeAdminLogin } = currentClient;

            if ( connection ) {
                if ( isError ) {
                    let message: IWSMessage | null = null;
                    let errorMessage: string = '';

                    if ( errorType ) {
                        if ( errorType in [ 'WebSocket', 'Stream', 'CompressImage' ] ) message = this._createMessage('uploadImage', 'ERROR');
                        else if ( errorType === 'Cancel' ) {
                            message = this._createMessage('uploadImage', 'CANCEL_UPLOAD_DONE');
                        }

                        switch ( errorType ) {
                            case 'WebSocket': { errorMessage = 'Websocket error'; break; }
                            case 'Stream': { errorMessage = 'Stream error'; break; }
                            case 'Cancel': { errorMessage = 'Cancel error'; break; }
                            case 'CompressImage': { errorMessage = 'Compress Image error'; break; }
                        }

                        connection.send(JSON.stringify(message));
                    }

                    connection.terminate();
                    currentClient.connection = null;

                    activeWriteStream?.destroy();
                    await unlink(imagePath);

                    this._webSocketClients = this._webSocketClients.filter(( client => client.connection ));

                    await this._appService.logLineAsync(
                        `Connection close. WebSocketClientId --- ${ webSocketClientId }, 
                        login --- ${ activeAdminLogin }. ${ errorMessage }`,
                        true, 'webSocket'
                    );
                } else {
                    connection.terminate();
                    currentClient.connection = null;

                    const newImageInfo: Stats = await lstat(imagePath);
                    if ( newImageInfo.size !== imageMetaSize ) {
                        activeWriteStream?.destroy();
                        await unlink(imagePath);
                    }

                    this._webSocketClients = this._webSocketClients.filter(client => client._id !== _id);
                }

                await this._appService.logLineAsync(
                    `Connection close. WebSocketClientId --- ${ webSocketClientId }, 
                    login --- ${ activeAdminLogin }`, 
                    false, 'webSocket'
                );
            }
        }
    }

    /**
        * Create message for webSocket client.
        * 
        * @param   eventType Type of message.
        * @param   eventText Message text.
        * @param   percentUploadedOptions Data of currently uploaded image.
        * 
        * @returns WebSocket message.
    */
    private _createMessage (eventType: 'timer' | 'uploadImage' | 'info', eventText: string, percentUploadedOptions?: IPercentUploadedOptions): IWSMessage {
        const message: IWSMessage = {
            event: eventType,
            text: eventText
        }
    
        if ( percentUploadedOptions ) message.percentUploaded = Math.round((percentUploadedOptions.uploadedSize / percentUploadedOptions.imageMetaSize) * 100);
    
        return message;
    }

    /**
        * Check active web socket client count.
        * 
        * @returns `true` if max active client uploads or `false`.
    */
    private _checkActiveWebSocketClientsCount (): boolean {
        let activeUploadsClientNumber: number = 0;
        this._webSocketClients.forEach(client => client.activeWriteStream !== null ? activeUploadsClientNumber += 1 : null);
        if ( activeUploadsClientNumber > 3 ) return false;

        return true;
    }

    private async _imageTypeValidate (currentWebSocketClient: IWebSocketClient): Promise<boolean> {
        const { _id, activeAdminLogin, imagePath, uploadedSize } = currentWebSocketClient;

        const imageFirstBytes: Buffer[] = [];

        const readStream: ReadStream = createReadStream(imagePath, {
            start: 0,
            end: uploadedSize
        });

        for await ( const chunk of readStream ) {
            imageFirstBytes.push(chunk);

            await this._appService.logLineAsync(
                `ImageTypeValidate - bytes readed: ${ chunk.toString() }. 
                WebSocketClientId --- ${ _id }, login --- ${ activeAdminLogin }`, 
                false, 'webSocket'
            );
        }

        await this._appService.logLineAsync(
            `ImageTypeValidate - first bytes fully readed. 
            WebSocketClientId --- ${ _id }, login --- ${ activeAdminLogin }`, 
            false, 'webSocket'
        );

        let ext: string = '';

        const imageFirstBytesBuffer: Buffer<ArrayBuffer> = Buffer.concat(imageFirstBytes);
        const fileTypeFromFileResult: FileTypeResult | undefined = await fileTypeFromBuffer(imageFirstBytesBuffer);
        if ( fileTypeFromFileResult ) ext = fileTypeFromFileResult.ext;

        if ( !this._appService.supportedImageFileTypes.map(imageFileType => imageFileType.replace('image/', '')).includes(ext) ) {
            await this._appService.logLineAsync(
                `ImageTypeValidate - validation is failed. 
                WebSocketClientId --- ${ _id }, login --- ${ activeAdminLogin }`, 
                false, 'webSocket'
            );

            return false;
        }

        return true;
    }
}