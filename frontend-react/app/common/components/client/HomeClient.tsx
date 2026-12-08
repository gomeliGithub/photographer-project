'use client';

import { usePathname } from "next/navigation";
import { useRef } from "react";
import type { RefObject } from "react";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import { useMediaQuery } from "@/app/common/hooks/useMediaQuery";
import { useImagePhotographyContainers } from "@/app/common/hooks/useImagePhotographyContainers";

import type { IIntersectionObserverInit } from "@photographer-project/types";

export default function HomeClient (): null {
    const isHomePage: boolean = useStoreSelectors('common', 'isHome');
    const { homePage, desktopDevice } = useStoreActions();
    homePage(usePathname() === '/' ? true : false);

    const intersectionObserversRef: RefObject<IntersectionObserver[] | null> = useRef<IntersectionObserver[] | null>(null);

    function changeScrollVisiableAnimationState ( index: number, newState?: string ): void {
        // const imagePhotographyContainers: HTMLDivElement[] = Array.from(document.querySelectorAll('.imagePhotographyContainer'));
        // const currentElement: HTMLDivElement | undefined = imagePhotographyContainers.at(index);

        const imagePhotographyTypesGroup: HTMLDivElement | null = Array.from(document.querySelectorAll('.imagePhotographyTypesGroup'))[index] as HTMLDivElement | null;
        if ( imagePhotographyTypesGroup ) {
            const imagePhotographyContainers: HTMLDivElement[] = Array.from(imagePhotographyTypesGroup.querySelectorAll('.imagePhotographyContainer'));  
            imagePhotographyContainers.forEach(container => {
                if ( !newState ) {
                    if ( container.classList.contains('visiable') ) container.classList.replace('visiable', 'unvisiable');
                    else container.classList.replace('unvisiable', 'visiable');
                } else {
                    container.classList.remove('unvisiable', 'visiable');
                    container.classList.add(newState);
                }
            });
        }
    };

    function snapSectionScrollObserve (): void {
        const callback = ( entries: IntersectionObserverEntry[] ) => {
            entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
                const imagePhotographyContainerIndexNumber: number = parseInt(target.getAttribute('image-photography-container-index-number') as string, 10);
        
                if ( isIntersecting ) {
                    if ( intersectionRatio >= 0 && intersectionRatio < 0.45 ) {
                        // console.log('Элемент появился в области наблюдения');
                    }
        
                    if ( intersectionRatio >= 0.45 && intersectionRatio < 0.75 ) {
                        // console.log('Элемент наполовину в области наблюдения');
        
                        changeScrollVisiableAnimationState(imagePhotographyContainerIndexNumber);
                    }
        
                    if ( intersectionRatio === 1 ) {
                        // console.log('Элемент полностью в области наблюдения');
                    }
                } else {
                    // console.log('Нет пересечения');
                             
                    changeScrollVisiableAnimationState(imagePhotographyContainerIndexNumber, 'unvisiable');
                }
            });
        };
        
        const nav: HTMLElement = document.querySelector('nav') as HTMLElement;
        const footer: HTMLElement = document.querySelector('footer') as HTMLElement;
        const intersectionObserverOptions: IIntersectionObserverInit = {
            root: document.getElementById('main-container') as HTMLDivElement, // root: undefined
            threshold: [ 0, 0.5, 1 ],
            rootMargin: `${ nav.offsetHeight }px 0px ${ footer.offsetHeight }px 0px`,
            trackVisibility: false
        }
        
        const imagePhotographyTypesGroups: HTMLDivElement[] = Array.from(document.querySelectorAll('.imagePhotographyTypesGroup'));
        
        imagePhotographyTypesGroups.forEach(( group, index ) => {
            intersectionObserversRef.current ??= [];
        
            intersectionObserversRef.current.push(new IntersectionObserver(callback, intersectionObserverOptions));
            intersectionObserversRef.current[index].observe(group);
        });
    };

    function destroyIntersectionObserver (): void {
        if ( intersectionObserversRef.current !== null ) {
            intersectionObserversRef.current.forEach(observer => observer.disconnect());
            intersectionObserversRef.current = null;
        }
    };

    function handleDeviceChange (mq: MediaQueryList | MediaQueryListEvent): void {
        if ( mq.matches ) {
            desktopDevice(true);

            if ( isHomePage ) {
                changeScrollVisiableAnimationState(0, 'unvisiable');
                changeScrollVisiableAnimationState(1, 'unvisiable');
                changeScrollVisiableAnimationState(2, 'unvisiable');
            }

            snapSectionScrollObserve();
        } else {
            desktopDevice(false);

            if ( isHomePage ) {
                changeScrollVisiableAnimationState(0, 'visiable');
                changeScrollVisiableAnimationState(1, 'visiable');
                changeScrollVisiableAnimationState(2, 'visiable');
            }

            destroyIntersectionObserver();
        }
    };

    useMediaQuery('(min-width: 1024px) and (orientation: landscape)', handleDeviceChange);
    useImagePhotographyContainers();

    return null;
}