import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy (req: NextRequest): NextResponse {
    const { nextUrl } = req;

    if ( nextUrl.pathname.startsWith('/gallery') ) {
        const photographyType: string = nextUrl.toString().split('/')[1];
        setCustomHeader(req, 'x-gallery-photography-type', photographyType);
    }

    if ( nextUrl.pathname.startsWith('/sign') ) {
        const signOperation: string = nextUrl.toString().split('/')[2];
        setCustomHeader(req, 'x-auth-sign-operation', signOperation);
    }

    return NextResponse.next();
}

function setCustomHeader (currentRequest: NextRequest, name: string, value: string): NextResponse {
    const requestHeaders: Headers = new Headers(currentRequest.headers);
    requestHeaders.set(name, value);

    return NextResponse.next({
        request: {
            headers: requestHeaders,
        }
    });
}