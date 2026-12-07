'use client';

import { useEffect, useEffectEvent } from 'react';

export function useMediaQuery (
    query: string,
    onChange: (ev: MediaQueryListEvent) => void
): void {
    const onMediaChange = useEffectEvent((ev: MediaQueryListEvent) => {
        onChange(ev);
    });

    useEffect(() => {
        const mediaQuery: MediaQueryList = window.matchMedia(query);

        mediaQuery.addEventListener('change', onMediaChange);

        return () => {
            mediaQuery.removeEventListener('change', onMediaChange);
        };
    }, [ query ]);
}