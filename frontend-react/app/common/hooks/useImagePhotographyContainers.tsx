'use client';

import { useEffect, useEffectEvent } from "react";

import { useStoreSelectors } from "./useStoreSelectors";

export function useImagePhotographyContainers (): void {
    const isDesktopDevice: boolean = useStoreSelectors('common', 'desktopDevice');

    const changeMouseTriggerAnimationState = useEffectEvent((ev: MouseEvent) => {
        const currentEventTarget: HTMLDivElement | null = ev.currentTarget as HTMLDivElement | null;
        
        if ( isDesktopDevice && currentEventTarget ) {
            const nestedLink: HTMLAnchorElement | null = currentEventTarget.querySelector('.photograpyTypeLinkContainer');
            const secondNestedLink: HTMLAnchorElement | null = currentEventTarget.querySelector('.linkButtonContainer');
    
            // if ( nestedLink && secondNestedLink ) { ///////////////////// NEW /////////////////////////////
                if ( nestedLink!.classList.contains('enter') ) {
                    nestedLink!.classList.replace('enter', 'leave');
    
                    secondNestedLink!.classList.replace('enter', 'leave');
                } else {
                    nestedLink!.classList.replace('leave', 'enter');
    
                    secondNestedLink!.classList.replace('leave', 'enter');
                }
            // }
        }
    });

    const addImagePhotographyContainersListeners = useEffectEvent(() => {
        const imagePhotographyContainers: HTMLDivElement[] = Array.from(document.querySelectorAll('.imagePhotographyContainer'));
    
        imagePhotographyContainers.forEach(container => {
            container.addEventListener('mouseenter', changeMouseTriggerAnimationState);
            container.addEventListener('mouseleave', changeMouseTriggerAnimationState);
            // container.addEventListener('click', startMouseTriggerAnimationClick);
        });

        return imagePhotographyContainers;
    });

    useEffect(() => {
        const imagePhotographyContainers: HTMLDivElement[] = addImagePhotographyContainersListeners();

        return () => {
            imagePhotographyContainers.forEach(container => {
                container.removeEventListener('mouseenter', changeMouseTriggerAnimationState);
                container.removeEventListener('mouseleave', changeMouseTriggerAnimationState);
            });
        }
    }, []);
}