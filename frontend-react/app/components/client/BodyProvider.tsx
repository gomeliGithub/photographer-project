'use client';

import { usePathname } from "next/navigation";
import { type JSX, type RefObject, type SyntheticEvent, useEffect, useRef, useState } from "react";

import { BodyContext } from "@/app/contexts/BodyContext";

import { IActiveClientState, IClientBrowser, IIntersectionObserverInit, IModalState, INavbarState } from "@photographer-project/types";

import { environment } from "@/app/environment";

export default function BodyProvider ({ children }: { children: React.ReactNode }): JSX.Element {
    const [ mounted, setMounted ] = useState<boolean>(false);

    const [ navbarState, setNavbarState ] = useState<INavbarState>({
        element: null,
        isCollapsed: true,
        animationState: 'static',
        prevAnimationState: null,
    });
    const [ activeClientData, setActiveClientData ] = useState<IActiveClientState>({
        data: null,
        loading: true
    });
    const [ modalData, setModalData ] = useState<IModalState>({
        isOpen: false,
        props: null
    });

    const isHomePage: boolean = usePathname() === '/' ? true : false;

    const mediaQueryListRef: RefObject<MediaQueryList | null> = useRef<MediaQueryList | null>(null);
    let isDesktopDevice: boolean = false;

    let intersectionObservers: IntersectionObserver[] | null = null;

    async function getActiveClient (): Promise<void> {
        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/sign/getActiveClient`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });
            if ( res.status === 200 ) {
                const clientData: IClientBrowser = await res.json();
                setActiveClientData(prevState => ({ ...prevState, data: Object.values(clientData).every(prop => prop === null) ? null : clientData }));
            }
        } catch {
            setModalData(prevState => ({
                ...prevState,
                isOpen: true,
                props: {
                    title: 'Add Translation',
                    type: 'error'
                }
            }));
        } finally {
            setActiveClientData(prevState => ({ ...prevState, loading: false }));
        }
    }

    function scrollListener (e: SyntheticEvent | Event): void {
        const scrollTop: number = (e as SyntheticEvent).currentTarget.scrollTop;
        // const scrollHeight: number = e.currentTarget.scrollHeight;
        // const clientHeight: number = e.currentTarget.clientHeight;

    
        if ( scrollTop > 50 ) {
            setNavbarState!(prevState => ({ ...prevState, animationState: 'scrolled' }));
        } else {
            setNavbarState!(prevState => ({ ...prevState, animationState: 'static' }));
        }
    
        /* if ( scrollTop + clientHeight >= scrollHeight - 1 ) {
            this._clientService.setScrollPageBottomStatus(true);
        } */
    
        setNavbarState!(prevState => ({ ...prevState, prevAnimationState: undefined }));
    }

    function mouseDownListener (e: SyntheticEvent | Event): void {
        // if ( navbarState!.element ) { ///////////////////////// NEW /////////////////////////
            if ( !navbarState!.element!.contains((e as SyntheticEvent).currentTarget) ) {
                if ( !navbarState!.isCollapsed ) navbarTogglerListener(true);
            }
        // }
    }

    function navbarTogglerListener (animationStart: boolean): void { 
        if ( animationStart ) setNavbarState(prevState => ({ ...prevState, isCollapsed: !navbarState.isCollapsed }));

        setNavbarState!(prevState => ({ ...prevState, isCollapsed: !navbarState!.isCollapsed }));

        if ( !navbarState!.prevAnimationState ) setNavbarState!(prevState => ({ ...prevState, prevAnimationState: navbarState!.animationState as string }));

        if ( navbarState!.prevAnimationState === 'static' ) {
            // if ( !navbarState!.isCollapsed ) setNavbarState!(prevState => ({ ...prevState, animationState: 'scrolled' }));
            // else {
                setNavbarState!(prevState => ({ ...prevState, animationState: 'static', prevAnimationState: null }));
            // }
        } else if ( navbarState!.prevAnimationState === 'scrolled' ) {
            if ( !navbarState!.isCollapsed ) setNavbarState!(prevState => ({ ...prevState, animationState: 'scrolled' }));
        }
    }

    function changeScrollVisiableAnimationState (index: number, newState?: string): void {
        // const imagePhotographyContainers: HTMLDivElement[] = Array.from(document.querySelectorAll('.imagePhotographyContainer'));
        // const currentElement: HTMLDivElement | undefined = imagePhotographyContainers.at(index);


        const imagePhotographyTypesGroup: HTMLDivElement = Array.from(document.querySelectorAll('.imagePhotographyTypesGroup'))[index] as HTMLDivElement;
        
        if ( imagePhotographyTypesGroup ) {
            const imagePhotographyContainers: HTMLDivElement[] = Array.from(imagePhotographyTypesGroup.querySelectorAll('.imagePhotographyContainer'));  
            imagePhotographyContainers.forEach(container => {
                // if ( container ) { ////////////////// NEW /////////////////////////
                    if ( !newState ) {
                        if ( container.classList.contains('visiable') ) container.classList.replace('visiable', 'unvisiable');
                        else container.classList.replace('unvisiable', 'visiable');
                    } else {
                        container.classList.remove('unvisiable', 'visiable');
                        container.classList.add(newState);
                    }
                // }
            });
        }
    }

    function destroyIntersectionObserver (): void {
        if ( intersectionObservers !== null ) {
            intersectionObservers.forEach(observer => observer.disconnect());
            intersectionObservers = null;
        }
    }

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
            if ( intersectionObservers === null ) intersectionObservers = [];

            intersectionObservers!.push(new IntersectionObserver(callback, intersectionObserverOptions));
            intersectionObservers![index].observe(group);
        });
    }

    function changeMouseTriggerAnimationState (this: HTMLDivElement): void {
        if ( isDesktopDevice ) {
            const nestedLink: HTMLAnchorElement | null = this.querySelector('.photograpyTypeLinkContainer');
            const secondNestedLink: HTMLAnchorElement | null = this.querySelector('.linkButtonContainer');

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
    }

    function addImagePhotographyContainersListeners (): void {
        const imagePhotographyContainers: HTMLDivElement[] = Array.from(document.querySelectorAll('.imagePhotographyContainer'));

        imagePhotographyContainers.forEach(container => {
            container.addEventListener('mouseenter', changeMouseTriggerAnimationState);
            container.addEventListener('mouseleave', changeMouseTriggerAnimationState);
            // container.addEventListener('click', startMouseTriggerAnimationClick);
        })
    }

    function modalCloseListener (): void {
        setModalData(prevState => ({
            ...prevState,
            isOpen: false,
            props: null
        }));
    }

    function handleDeviceChange (mq: MediaQueryList | MediaQueryListEvent): void {
        if ( mq.matches ) {
            isDesktopDevice = true;

            if ( mounted && isHomePage ) {
                changeScrollVisiableAnimationState(0, 'unvisiable');
                changeScrollVisiableAnimationState(1, 'unvisiable');
                changeScrollVisiableAnimationState(2, 'unvisiable');
            }

            snapSectionScrollObserve();
        } else {
            isDesktopDevice = false;

            if ( mounted && isHomePage ) {
                changeScrollVisiableAnimationState(0, 'visiable');
                changeScrollVisiableAnimationState(1, 'visiable');
                changeScrollVisiableAnimationState(2, 'visiable');
            }

            destroyIntersectionObserver();
        }
    }

    function onMediaChange (event: MediaQueryListEvent): void {
        handleDeviceChange(event);
    }

    const listenersRef: RefObject<{
        navbarState: INavbarState;
        scrollListener: (e: SyntheticEvent | Event) => void;
        mouseDownListener: (e: SyntheticEvent | Event) => void;
        handleDeviceChange: (mq: MediaQueryList | MediaQueryListEvent) => void;
        onMediaChange: (event: MediaQueryListEvent) => void;
        addImagePhotographyContainersListeners: () => void;
    }> = useRef({ navbarState, scrollListener, mouseDownListener, handleDeviceChange, onMediaChange, addImagePhotographyContainersListeners });
    listenersRef.current = { navbarState, scrollListener, mouseDownListener, handleDeviceChange, onMediaChange, addImagePhotographyContainersListeners };

    useEffect(() => {
        setMounted(true);

        const currentNavbarState: INavbarState = listenersRef.current.navbarState;
        const addImagePhotographyContainersListeners: () => void = listenersRef.current.addImagePhotographyContainersListeners;

        ( async () => await getActiveClient() )();

        const stableScrollHandler = ( e: SyntheticEvent | Event ) => listenersRef.current.scrollListener(e);
        const stableMouseDownHandler = ( e: SyntheticEvent | Event ) => listenersRef.current.mouseDownListener(e);


        const mainContainer: HTMLDivElement = document.querySelector('#main-container')!;
        mainContainer.addEventListener('scroll', stableScrollHandler);
        mainContainer.addEventListener('mousedown', stableMouseDownHandler);

        if ( currentNavbarState.element ) {
            currentNavbarState.element.classList.remove('sticky-top');
            currentNavbarState.element.classList.add('fixed-top');
        }

        const footerElement: HTMLElement = document.querySelector('footer') as HTMLElement;
        footerElement.classList.remove('position-relative');
        footerElement.classList.add('bottom-0', 'position-absolute');

        mediaQueryListRef.current = window.matchMedia('(min-width: 1024px) and (orientation: landscape)');
        listenersRef.current.handleDeviceChange(mediaQueryListRef.current);

        const stableMediaChangeHandler = ( e: MediaQueryListEvent ) => listenersRef.current.onMediaChange(e);
        mediaQueryListRef.current.addEventListener('change', stableMediaChangeHandler);

        addImagePhotographyContainersListeners();

        return () => {
            mainContainer.removeEventListener('scroll', stableScrollHandler);
            document.body.removeEventListener('mousedown', stableMouseDownHandler);

            if ( currentNavbarState.element ) {
                currentNavbarState.element.classList.remove('fixed-top');
                currentNavbarState.element.classList.add('sticky-top');
            }

            footerElement.classList.remove('bottom-0', 'position-absolute');
            footerElement.classList.add('position-relative');

            mediaQueryListRef.current!.removeEventListener('change', stableMediaChangeHandler);
        };
    }, []);

    return (
        <BodyContext.Provider value={{ 
            activeClientData,
            isHomePage,
            navbar: {
                state: navbarState,
                setState: setNavbarState,
                togglerListener: navbarTogglerListener
            },
            isDesktopDevice,
            modal: {
                data: modalData,
                setData: setModalData,
                closeListener: modalCloseListener
            }
        }}>
            {children}
        </BodyContext.Provider>
    );
}