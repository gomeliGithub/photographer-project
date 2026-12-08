'use client';

import type { JSX, SyntheticEvent } from "react";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

export default function MainContainer ({ children }: { children: React.ReactNode }): JSX.Element {
    const navbarIsCollapsed: boolean = useStoreSelectors('navbar', 'isCollapsed');
    const { animationState, prevAnimationState, toggleCollapsedButton } = useStoreActions();

    function scrollListener (e: SyntheticEvent): void {
        const scrollTop: number = e.currentTarget.scrollTop;
        // const scrollHeight: number = e.currentTarget.scrollHeight;
        // const clientHeight: number = e.currentTarget.clientHeight;
        
        if ( scrollTop > 50 ) {
            animationState('scrolled');
        } else {
            animationState('static');
        }
        
        /* if ( scrollTop + clientHeight >= scrollHeight - 1 ) {
            this._clientService.setScrollPageBottomStatus(true);
        } */
    
        prevAnimationState(null);
    }

    function mouseDownListener (e: SyntheticEvent): void {
        const navbarElement: HTMLElement | null = document.querySelector('.navbar');
        if ( !navbarElement?.contains(e.currentTarget) ) {
            if ( !navbarIsCollapsed ) toggleCollapsedButton(true);
        }
    }
    
    return (
        <div className="overflow-x-hidden overflow-y-scroll w-100 h-100 flex-grow-1" id="main-container"
            onScroll={ scrollListener }
            onMouseDown={ mouseDownListener }
        >
            { children }
        </div>
    );
}