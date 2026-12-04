import { Injectable, NestInterceptor } from '@nestjs/common';
import type { ExecutionContext, CallHandler} from '@nestjs/common';
import { map } from 'rxjs';
import type { Observable } from 'rxjs';

import type { IRequest } from '@photographer-project/types';

@Injectable()
export class BigIntInterceptor implements NestInterceptor {
    intercept (context: ExecutionContext, next: CallHandler): Observable<Record<string, bigint | string> | null> {
        const req: IRequest = context.switchToHttp().getRequest<IRequest>();

        if ( req.url.startsWith('/api/client/downloadOriginalImage') ) return next.handle();
        
        return next.handle().pipe(map(data => this._convertBigIntToString(data)));
    }

    private _convertBigIntToString (data: Record<string, bigint | string> | null): Record<string, bigint | string> | null {
        if ( Array.isArray(data) ) {
            data.map(item => this._convertBigIntToString(item));
        } else if ( data !== null && typeof data === 'object' ) {
            Object.keys(data).forEach(key => {
                if ( typeof data[key] === 'bigint' ) data[key] = data[key].toString();
                else if ( typeof data[key] === 'object' ) {
                    this._convertBigIntToString(data[key]);
                }
            });
        }

        return data;
    }
}