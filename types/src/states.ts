import type { IClientBrowser, Image_photography_types } from "./global";
import type { IModalProps } from "./props";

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