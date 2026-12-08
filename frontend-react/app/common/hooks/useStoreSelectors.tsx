'use client';

import { useAppSelector } from "@/app/redux/store";
import { modalSlice } from "@/app/redux/slices/modalSlice";
import { commonSlice } from "@/app/redux/slices/commonSlice";
import { navbarSlice } from "@/app/redux/slices/navbarSlice";
import { activeClientSlice } from "@/app/redux/slices/activeClientSlice";
import { pricesSlice } from "@/app/redux/slices/pricesSlice";
import { signFormSlice } from "@/app/redux/slices/signFormSlice";

import type { IClientBrowser, Image_photography_types, IModalProps, TClientAuthData, TValidationStatus } from "@photographer-project/types";

export function useStoreSelectors (slice: 'modal', selector: 'isOpen'): boolean;
export function useStoreSelectors (slice: 'modal', selector: 'props'): IModalProps | null;
export function useStoreSelectors (slice: 'common', selector: 'isHome'): boolean
export function useStoreSelectors (slice: 'common', selector: 'desktopDevice'): boolean
export function useStoreSelectors (slice: 'navbar', selector: 'isCollapsed'): boolean
export function useStoreSelectors (slice: 'navbar', selector: 'animationState'): 'static' | 'scrolled'
export function useStoreSelectors (slice: 'activeClient', selector: 'data'): IClientBrowser | null
export function useStoreSelectors (slice: 'activeClient', selector: 'isLoading'): boolean
export function useStoreSelectors (slice: 'activeClient', selector: 'type'): string | undefined
export function useStoreSelectors (slice: 'prices', selector: 'selectedPhotographyType'): Image_photography_types | null
export function useStoreSelectors (slice: 'prices', selector: 'sendOrderFormIsShow'): boolean
export function useStoreSelectors (slice: 'signForm', selector: 'clientAuthData'): TClientAuthData
export function useStoreSelectors (slice: 'signForm', selector: 'validationStatus'): TValidationStatus
export function useStoreSelectors (
    slice: 'modal' | 'common' | 'navbar' | 'activeClient' | 'prices' | 'signForm', 
    selector?: 'isOpen' | 'props' 
    | 'isHome' | 'desktopDevice' 
    | 'isCollapsed' | 'animationState' 
    | 'data' | 'isLoading' | 'type'
    | 'selectedPhotographyType' | 'sendOrderFormIsShow'
    | 'clientAuthData' | 'validationStatus'
) {
    return useAppSelector(state =>
        slice === 'modal' ?
            selector === 'isOpen' ? modalSlice.selectors.isOpen(state) : modalSlice.selectors.props(state) :
        slice === 'common' ?
            selector === 'isHome' ? commonSlice.selectors.homePage(state) : commonSlice.selectors.desktopDevice(state) :
        slice === 'navbar' ?
            selector === 'isCollapsed' ? navbarSlice.selectors.isCollapsed(state) : navbarSlice.selectors.animationState(state) :
        slice === 'activeClient' ?
            selector === 'data' ? activeClientSlice.selectors.data(state) : 
                selector === 'isLoading' ? activeClientSlice.selectors.isLoading(state) : activeClientSlice.selectors.type(state) :
        slice === 'prices' ?
            selector === 'selectedPhotographyType' ? pricesSlice.selectors.selectedPhotographyType(state) : pricesSlice.selectors.sendOrderFormIsShow(state) :
        selector === 'clientAuthData' ? signFormSlice.selectors.clientAuthData(state) : signFormSlice.selectors.validationStatus(state)
    );
}