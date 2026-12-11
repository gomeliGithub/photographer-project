import type { IClientBrowser, Image_display_types, Image_photography_types } from "./global";
import type { IModalProps } from "./props";
import type { TSortBy_Types } from "./options";
import type { ICompressedImageWithoutRelationFields } from "./models";

export interface INavbarState {
    isCollapsed: boolean;
    animationState: 'static' | 'scrolled';
    prevAnimationState: 'static' | 'scrolled' | null;
}

export interface IActiveClientState {
    data: IClientBrowser | null;
    loading: boolean;
}

export interface IModalState {
    isOpen: boolean;
    props: IModalProps | null;
}

export interface ICommonState {
    isHomePage: boolean;
    isDesktopDevice: boolean;
}

export interface IPricesState {
    selectedPhotographyType: Image_photography_types | null;
    sendOrderFormIsShow: boolean;
}

export interface ISignFormState {
    clientAuthData: {
        clientLogin: string | null;
        clientPassword: string | null;
        clientFullName: string | null;
        clientEmail: string | null;
    };
    validationStatus: {
        login: boolean;
        password: boolean;
        fullName: boolean;
        email: boolean;
    };
}

export type TClientAuthData = ISignFormState['clientAuthData'];
export type TValidationStatus = ISignFormState['validationStatus'];

export interface ISendOrderFormState {
    orderType: {
        value: 'consultation' | 'full';
        validationStatus: boolean;
    };
    phoneNumber: {
        value: string | null;
        validationStatus: boolean;
    };
    orderComment: {
        value: string | null;
        validationStatus: boolean;
    };
}

export interface IAdminPanelState {
    searchImagesForm: {
        isShow: boolean;
        fieldsData: {
            dateFrom: string | null;
            dateUntil: string | null;
            photographyTypes: boolean[];
            displayTypes: boolean[];
            sortBy: TSortBy_Types | null;
        },
        fieldsDataTEST: {
            dateFrom: { value: string | null; prevValue: string | null; validated: boolean; };
            dateUntil: { value: string | null; prevValue: string | null; validated: boolean; };
            photographyTypes: { value: Image_photography_types[] | null; prevValue: Image_photography_types[] | null; validated: boolean; };
            displayTypes: { value: Image_display_types[] | null; prevValue: Image_display_types[] | null; validated: boolean; };
            sortBy: { value: TSortBy_Types | null; prevValue: TSortBy_Types | null; validated: boolean; };
        }
        prevPhotographyTypesNotChange: boolean;
        prevDisplayTypesNotChange: boolean;
    },
    compressedImages: {
        list: ICompressedImageWithoutRelationFields[];
        listCount: number;
        additionalIsExists: boolean;
    },
    compressedImagesExternalData: {
        containersAnimationCurrent: string[];
        dataContainersAnimationCurrent: string[];
        containersDeleteStatus: boolean[];
        thumbnailUrls: string[];
        containerAnimationIsDone: boolean;
        buttonsIsHidden: boolean;
        dataIsLoaded: boolean;
        changeImageDataFormSubmitButtonsHiddenStatus: boolean[];
    },
    resetButtonIsDisabled: boolean;
}

export type TSearchImagesFormFields = IAdminPanelState['searchImagesForm']['fieldsData'];
export type TSearchImagesFormFieldsTEST = IAdminPanelState['searchImagesForm']['fieldsDataTEST'];
export type TSearchImagesFormFieldsPropTEST = TSearchImagesFormFieldsTEST['dateFrom' | 'dateUntil' | 'photographyTypes' | 'displayTypes' | 'sortBy'];
export type TCompressedImagesProp = IAdminPanelState['compressedImages'];
export type TCompressedImagesPropValue = IAdminPanelState['compressedImages'][keyof TCompressedImagesProp];
export type TCompressedImagesExternalDataProp = IAdminPanelState['compressedImagesExternalData'];

export interface ISearchImagesFormValidatedData {
    dateFrom?: Date;
    dateUntil?: Date;
    photographyTypes?: Image_photography_types[];
    displayTypes?: Image_display_types[];
    sortBy?: TSortBy_Types;
}

/*export interface ICompressedImagesExternalData {
    containersAnimationCurrent: string[];
    dataContainersAnimationCurrent: string[];
    containersDeleteStatus: boolean[];
    thumbnailUrls: string[];
    containerAnimationIsDone: boolean;
    buttonsIsHidden: boolean;
    dataIsLoaded: boolean;
}*/