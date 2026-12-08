'use client';

import { useEffect } from 'react';

export default function BootstrapClient (): null {
    useEffect(() => {
        void import('bootstrap');
    }, []);

    return null;
}