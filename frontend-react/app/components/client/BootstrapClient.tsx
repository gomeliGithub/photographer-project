'use client';

import { useEffect } from 'react';

export default function BootstrapClient (): null {
    useEffect(() => {
        import('bootstrap');
    }, []);

    return null;
}