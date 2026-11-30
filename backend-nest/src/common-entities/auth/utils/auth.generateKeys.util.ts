import { createHmac, randomBytes } from 'node:crypto';

import type { I__secure_fgpData } from '@photographer-project/types';

export function generateJWT_SecretCode (): string {
    const JWTSecretCode: string = (createHmac("SHA512", randomBytes(512))).digest('hex');
    
    return JWTSecretCode;
}

export function generate__secure_fgp (): I__secure_fgpData {
    const __secure_fgp: string = randomBytes(50).toString("hex");
    const __secure_fgpHash: string = createHmac("SHA256", __secure_fgp).digest('hex');

    return {
        __secure_fgp: __secure_fgp,
        __secure_fgpHash: __secure_fgpHash
    }
}

export function generateCookieSecret (): string {
    const cookieSecret: string = randomBytes(50).toString("hex");

    return cookieSecret;
}

export function generateCspNonce () {
    // const cspNonce = crypto.createHmac('sha512', crypto.randomBytes(512)).digest('base64');

    const cspNonce = randomBytes(32).toString('base64');

    return cspNonce;
}