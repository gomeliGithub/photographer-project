import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';

import mysqldump from 'mysqldump';

import { access, constants, readFile, writeFile } from 'node:fs/promises';

import { AppService } from '@/src/app.service';

@Injectable()
export class CronTasksService {
    constructor (
        private readonly _appService: AppService,
        private readonly _configService: ConfigService
    ) { }

    @Cron('0 0-23/12 * * *') // @Cron('0 0-23/12 * * *') - EVERY_12_HOURS // @Cron('*/30 * * * * *')
    public async databaseDump (): Promise<void> {
        const host: string = this._configService.getOrThrow<string>('DATABASE_HOST');
        const user: string = this._configService.getOrThrow<string>('DATABASE_USER');
        const password: string = this._configService.getOrThrow<string>('DATABASE_PASSWORD');
        const name: string = this._configService.getOrThrow<string>('DATABASE_NAME');

        const dateNow: number = Date.now();

        try {
            await mysqldump({
                connection: {
                    host,
                    user,
                    password,
                    database: name,
                },
                dumpToFile: `./databaseDumps/dump_${ dateNow }.sql`
            });

            await access(`./databaseDumps/dump_${ dateNow }.sql`, constants.F_OK);

            const dumpContents: string = await readFile(`./databaseDumps/dump_${ dateNow }.sql`, { encoding: 'utf8', flag: 'r+'});
            await writeFile(`./databaseDumps/dump_${ dateNow }.sql`, dumpContents.replace('/*!40101 SET NAMES utf8 */;', ''));

            await this._appService.logLineAsync(`Database dump success - DumpFile dump_${ dateNow }.sql`, false, 'server');
        } catch ( err ) {
            await this._appService.logLineAsync(`${ 'Database dump error - DumpFile dump_' + dateNow + '.sql' + err }.`, true, 'server');
        }
    }
}