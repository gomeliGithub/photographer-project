'use client';

import { useEffect } from "react";

export default function FooterClient (): null {
    useEffect(() => {
        const footerElement: HTMLElement | null = document.querySelector('footer');
        footerElement?.classList.remove('position-relative');
        footerElement?.classList.add('bottom-0', 'position-absolute');

        return () => {
            footerElement?.classList.remove('bottom-0', 'position-absolute');
            footerElement?.classList.add('position-relative');
        };
    }, []);

    return null;
}