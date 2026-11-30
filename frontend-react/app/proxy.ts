import { type NextRequest, NextResponse } from 'next/server';

export default function proxy (request: NextRequest): NextResponse {
    if ( request.nextUrl.pathname.startsWith('/gallery') ) {
        const photographyType: string = request.nextUrl.toString().split('/')[1];
        setCustomHeader(request, 'x-gallery-photography-type', photographyType);
    }

    if ( request.nextUrl.pathname.startsWith('/sign') ) {
        const signOperation: string = request.nextUrl.toString().split('/')[2];
        setCustomHeader(request, 'x-auth-sign-operation', signOperation);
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