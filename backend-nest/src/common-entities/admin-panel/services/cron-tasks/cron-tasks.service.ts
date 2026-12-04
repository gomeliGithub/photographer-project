import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';

import mysqldump from 'mysqldump';

import type { Stats } from 'node:fs';
import { access, constants, readFile, writeFile, readdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';

import { AppService } from '@/src/app.service';

import type { IComponentInfo } from '@photographer-project/types';

@Injectable()
export class CronTasksService {
    public routes = [
        { url: '/home', componentFileName: 'home.component.html' },
        { url: '/gallery/individual', componentFileName: 'gallery.component.html' },
        { url: '/gallery/children', componentFileName: 'gallery.component.html' },
        { url: '/gallery/wedding', componentFileName: 'gallery.component.html' },
        { url: '/gallery/family', componentFileName: 'gallery.component.html' },
        { url: '/adminPanel/imagesControl', componentFileName: 'admin-panel.component.html' },
        { url: '/adminPanel/ordersControl', componentFileName: 'admin-panel-orders-control.component.html' },
        { url: '/adminPanel/discountsControl', componentFileName: 'admin-panel-discounts-control.component.html' },
        { url: '/sign/up', componentFileName: 'client.component.html' },
        { url: '/sign/in', componentFileName: 'client.component.html' }
    ]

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

    private async getComponentsInfo (startPath: string, components: IComponentInfo[]): Promise<IComponentInfo[]> {
        const fileNames: string[] = await readdir(startPath);

        for ( const fileName of fileNames.filter(fileName => fileName !== 'node_modules' && !fileName.startsWith('.')) ) {
            const fileFullPath: string = resolve(startPath, fileName);
            const fileStat: Stats = await stat(fileFullPath);

            if ( fileStat.isDirectory() ) {
                const subFolderPath: string = fileFullPath;

                await this.getComponentsInfo(subFolderPath, components);
            } else if ( fileName.endsWith('component.html') ) {
                const routesInfo = this.routes.filter(routeInfo => routeInfo.componentFileName === fileName);

                if ( routesInfo.length === 1) {
                    const priority: number = this._setURLPriority(routesInfo[0].url);

                    components.push({ url: routesInfo[0].url, changeTime: fileStat.ctime, priority });
                }
                else routesInfo.forEach(routeInfo => {
                    const priority: number = this._setURLPriority(routeInfo.url);

                    components.push({ url: routeInfo.url, changeTime: fileStat.ctime, priority });
                });
            }
        }

        return components;
    }

    @Cron('0 0-23/3 * * *') // @Cron('0 0 3 * * *') // @Interval(10800000) // 3 hours
    public async createSitemap (): Promise<void> {
        const componentsInfo: IComponentInfo[] = await this.getComponentsInfo(join(process.cwd(), 'src'), [] as IComponentInfo[]);

const sitemap=`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${
    componentsInfo.map(componentsInfo => `
    <url>
        <loc>${ this._configService.getOrThrow<string>('SERVER_DOMAIN') }${ componentsInfo.url }</loc>
        <changefreq>weekly</changefreq>
        <priority>${ componentsInfo.priority }</priority>
        <lastmod>${ componentsInfo.changeTime.toISOString() }</lastmod>
    </url>    
`).join("")
}</urlset>
    `;

        await writeFile(resolve(join(process.cwd(), '../frontend-angular', 'dist', 'frontend-angular', 'browser'), 'sitemap.xml'), sitemap);
        await writeFile(resolve(join(process.cwd(), '../frontend-angular', 'src'), 'sitemap.xml'), sitemap);
    }

    private _setURLPriority (url: string): number {
        let priority: number = 0;

        switch ( true ) {
            case url === '/home': { priority = 1; break; }
            case url.startsWith('/gallery'): { priority = 0.9; break; }
            case url.startsWith('/sign'): { priority = 0.5; break; }
            case url.startsWith('/adminPanel'): { priority = 0.2; break; }
        }

        return priority;
    }
}