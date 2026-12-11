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
import { adminPanelSlice } from "@/app/redux/slices/adminPanelSlice";

import type { Image_photography_types, IModalProps, TClientAuthData, TCompressedImagesExternalDataProp, TCompressedImagesProp, TSearchImagesFormFields, TSearchImagesFormFieldsPropTEST, TSearchImagesFormFieldsTEST, TValidationStatus } from "@photographer-project/types";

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
    openSearchImagesForm: () => void;
    closeSearchImagesForm: () => void;
    fieldsData: <K extends keyof TSearchImagesFormFields>(newFieldsData: {
        fieldName: K;
        fieldValue: TSearchImagesFormFields[K];
    }) => void;
    setFieldsDataTEST: <F extends keyof TSearchImagesFormFieldsTEST, P extends keyof TSearchImagesFormFieldsPropTEST>(newFieldsData: {
        fieldName: F;
        propName: P;
        propValue: TSearchImagesFormFieldsTEST[F][P];
    }) => void;
    setPrevPhotographyTypesNotChange: (newValue: boolean) => void;
    setPrevDisplayTypesNotChange: (newValue: boolean) => void;
    setCompressedImages: <P extends keyof TCompressedImagesProp>(newCompressedImagesData: {
        propName: P;
        propValue: TCompressedImagesProp[P];
        push: boolean;
    }) => void;
    setCompressedImagesExternalData: <P extends keyof TCompressedImagesExternalDataProp>(newCompressedImagesExternalData: {
        propName: P;
        propValue: TCompressedImagesExternalDataProp[P];
        push: boolean;
    }) => void;
    setResetButtonIsDisabled: (newValue: boolean) => void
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

    const openSearchImagesForm = useCallback(() => {
        dispatch(adminPanelSlice.actions.open());
    }, [ dispatch ]);

    const closeSearchImagesForm = useCallback(() => {
        dispatch(adminPanelSlice.actions.close());
    }, [ dispatch ]);

    const fieldsData = useCallback(<K extends keyof TSearchImagesFormFields>( newFieldsData: { fieldName: K, fieldValue: TSearchImagesFormFields[K] } ) => {
        dispatch(adminPanelSlice.actions.fieldsData(newFieldsData));
    }, [ dispatch ]);

    const setFieldsDataTEST = useCallback(<F extends keyof TSearchImagesFormFieldsTEST, P extends keyof TSearchImagesFormFieldsPropTEST>( newFieldsData: { fieldName: F, propName: P, propValue: TSearchImagesFormFieldsTEST[F][P] } ) => {
        dispatch(adminPanelSlice.actions.fieldsDataTEST(newFieldsData));
    }, [ dispatch ]);

    const setPrevPhotographyTypesNotChange = useCallback(( newValue: boolean ) => {
        dispatch(adminPanelSlice.actions.prevPhotographyTypesNotChange({ newValue: newValue }));
    }, [ dispatch ]);

    const setPrevDisplayTypesNotChange = useCallback(( newValue: boolean ) => {
        dispatch(adminPanelSlice.actions.prevDisplayTypesNotChange({ newValue: newValue }));
    }, [ dispatch ]);

    const setCompressedImages = useCallback(<P extends keyof TCompressedImagesProp>(newCompressedImagesData: { propName: P, propValue: TCompressedImagesProp[P], push: boolean }) => {
        dispatch(adminPanelSlice.actions.compressedImages(newCompressedImagesData));
    }, [ dispatch ]);

    const setCompressedImagesExternalData = useCallback(<P extends keyof TCompressedImagesExternalDataProp>(newCompressedImagesExternalData: { propName: P, propValue: TCompressedImagesExternalDataProp[P], push: boolean }) => {
        dispatch(adminPanelSlice.actions.compressedImagesExternalData(newCompressedImagesExternalData));
    }, [ dispatch ]);

    const setResetButtonIsDisabled = useCallback(( newValue: boolean ) => {
        dispatch(adminPanelSlice.actions.resetButtonIsDisabled({ newValue: newValue }));
    }, [ dispatch ]);

    return {
        openModal, closeModal, 
        selectedPhotographyType, sendOrderFormIsShowed, 
        homePage, desktopDevice, 
        animationState, prevAnimationState, toggleCollapsedButton,
        fetchActiveClient,
        clientAuthData, validationStatus, clientSignUpOrIn,
        openSearchImagesForm, closeSearchImagesForm, fieldsData, setFieldsDataTEST, setPrevPhotographyTypesNotChange, setPrevDisplayTypesNotChange, setCompressedImages, setCompressedImagesExternalData, setResetButtonIsDisabled
    };
}