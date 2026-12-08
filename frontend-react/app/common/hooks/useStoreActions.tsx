'use client';

import { useCallback } from "react";

import { useAppDispatch } from "@/app/redux/store";
import { modalSlice } from "@/app/redux/slices/modalSlice";
import { pricesSlice } from "@/app/redux/slices/pricesSlice";
import { commonSlice } from "@/app/redux/slices/commonSlice";
import { navbarSlice } from "@/app/redux/slices/navbarSlice";
import { fetchActiveClientData } from "@/app/redux/thunks/fetchActiveClientThunk";
import { signFormSlice } from "@/app/redux/slices/signFormSlice";
import { clientSignUpOrInOp } from "@/app/redux/thunks/clientSignUpOrInOpThunk";

import type { Image_photography_types, IModalProps, TClientAuthData, TValidationStatus } from "@photographer-project/types";

export function useStoreActions (): {
    openModal: ( modalProps: IModalProps ) => void;
    closeModal: () => void;
    sendOrderFormIsShowed: () => void;
    selectedPhotographyType: ( eventKey: Image_photography_types ) => void;
    homePage: ( newValue: boolean ) => void;
    desktopDevice: ( newValue: boolean ) => void;
    animationState: ( newState: 'static' | 'scrolled' ) => void;
    prevAnimationState: ( newPrevState: 'static' | 'scrolled' | null ) => void;
    toggleCollapsedButton: (startAnimation: boolean) => void;
    fetchActiveClient: () => void;
    clientAuthData: ( newClientPropData: { prop: keyof TClientAuthData, newPropValue: string | null } ) => void;
    validationStatus: ( newValidationStatusPropData: { prop: keyof TValidationStatus, newPropValue: boolean } ) => void;
    clientSignUpOrIn: (signOperation: "up" | "in") => void;
} {
    const dispatch = useAppDispatch();

    const openModal = useCallback(( modalProps: IModalProps ) => {
        dispatch(modalSlice.actions.open({ props: modalProps }));
    }, [ dispatch ]);

    const closeModal = useCallback(() => {
        dispatch(modalSlice.actions.close());
    }, [ dispatch ]);

    const selectedPhotographyType = useCallback(( eventKey: Image_photography_types ) => {
        dispatch(pricesSlice.actions.selectedPhotographyType({ newSelectedPhotographyType: eventKey }));
    }, [ dispatch ]);
    
    const sendOrderFormIsShowed = useCallback(() => {
        dispatch(pricesSlice.actions.sendOrderFormIsShowed({ newSendOrderFormIsShowValue: true }));
    }, [ dispatch ]);

    const homePage = useCallback(( newValue: boolean ) => {
        dispatch(commonSlice.actions.homePage({ newHomePageValue: newValue }));
    }, [ dispatch ]);
    
    const desktopDevice = useCallback(( newValue: boolean ) => {
        dispatch(commonSlice.actions.desktopDevice({ newDesktopDeviceValue: newValue }));
    }, [ dispatch ]);

    const animationState = useCallback(( newState: 'static' | 'scrolled' ) => {
        dispatch(navbarSlice.actions.animationState({ newState }));
    }, [ dispatch ]);

    const prevAnimationState = useCallback(( newPrevState: 'static' | 'scrolled' | null ) => {
        dispatch(navbarSlice.actions.prevAnimationState({ newPrevState }));
    }, [ dispatch ]);

    const toggleCollapsedButton = useCallback(( startAnimation: boolean ) => {
        dispatch(navbarSlice.actions.toggleCollapsedButton({ startAnimation }));
    }, [ dispatch ]);

    const fetchActiveClient = useCallback(() => {
        void dispatch(fetchActiveClientData());
    }, [ dispatch ]);

    const clientAuthData = useCallback(( newClientPropData: { prop: keyof TClientAuthData, newPropValue: string | null } ) => {
        dispatch(signFormSlice.actions.clientAuthData(newClientPropData));
    }, [ dispatch ]);

    const validationStatus = useCallback(( newValidationStatusPropData: { prop: keyof TValidationStatus, newPropValue: boolean } ) => {
        dispatch(signFormSlice.actions.validationStatus(newValidationStatusPropData));
    }, [ dispatch ]);

    const clientSignUpOrIn = useCallback(( signOperation: 'up' | 'in' ) => {
        void dispatch(clientSignUpOrInOp(signOperation));
    }, [ dispatch ]);

    return { 
        openModal, closeModal, 
        selectedPhotographyType, sendOrderFormIsShowed, 
        homePage, desktopDevice, 
        animationState, prevAnimationState, toggleCollapsedButton,
        fetchActiveClient,
        clientAuthData, validationStatus, clientSignUpOrIn
    };
}