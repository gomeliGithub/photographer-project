'use client';

import { useRouter } from "next/router";
import { type RefObject, useCallback, useContext, useEffect, useRef, useState } from "react";
import { type JSX } from "react/jsx-runtime";

import { BodyContext } from "@/app/contexts/BodyContext";

import { IBodyContext, IFormProccesingProps, IFormProccesingState } from "@photographer-project/types";

import { environment } from "@/app/environment";

export default function FormProccesing (props: IFormProccesingProps): JSX.Element | null {
    const router = useRouter();
    
    const formElementRef: RefObject<HTMLFormElement | null> = useRef<HTMLFormElement | null>(null);
    const inputPasswordElementRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement | null>(null);
    const passwordSwitchCheckboxElementRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement | null>(null);
    const formControlInputElementsRef: RefObject<(HTMLInputElement | null)[]> = useRef<(HTMLInputElement | null)[]>([]);
    const errorMessageBlockElementsRef: RefObject<(HTMLDivElement | null)[]> = useRef<(HTMLDivElement | null)[]>([]);
    const signFormSubmitButtonRef: RefObject<HTMLButtonElement | null> = useRef<HTMLButtonElement | null>(null);

    const [ formProccesingData, setFormProccesingData ] = useState<IFormProccesingState>({
        clientLogin: null,
        clientPassword: null,
        clientFullName: null,
        clientEmail: null,
        validationStatus: {
            login: false,
            password: false,
            fullName: false,
            email: false
        }
    });

    const bodyContext: IBodyContext = useContext(BodyContext);

    /* async function signFormSubmitListener (): Promise<void> {
        if ( Object.values(formProccesingData.validationStatus!).every(status => status ) ) {
            try {
                let bodyData: string | null = null;

                if ( props.signOperation === 'up' ) {
                    bodyData = JSON.stringify({
                        sign: formProccesingData
                    });

                    const res: Response = await fetch(`${ environment.apiServerURL }/sign/up`, {
                        method: 'POST',
                        body: bodyData
                    });

                    if ( res.status === 200 ) {
                        router.replace('/sign/in');
                    } else bodyContext.modal.setData({
                        isOpen: true,
                        props: {
                            title: 'Add Translation',
                            type: 'error'
                        }
                    });
                } else {
                    bodyData = JSON.stringify({
                        sign: {
                            login: formProccesingData.clientLogin,
                            password: formProccesingData.clientPassword
                        }
                    });

                    const res: Response = await fetch(`${ environment.apiServerURL }/sign/in`, {
                        method: 'PUT',
                        body: bodyData,
                        headers: { 'Accept': 'text/plain' }
                    });

                    if ( res.status === 200 ) {
                        const access_token: string = await res.text();
                        localStorage.setItem('access_token', access_token);

                        router.replace('/');
                    } else bodyContext.modal.setData({
                        isOpen: true,
                        props: {
                            title: 'Add Translation',
                            type: 'error'
                        }
                    });
                }
            } catch {
                bodyContext.modal.setData({
                    isOpen: true,
                    props: {
                        title: 'Add Translation',
                        type: 'error'
                    }
                });
            }
        }
    } */
    const signFormSubmitListener = useCallback(async () => {
        if ( Object.values(formProccesingData.validationStatus!).every(status => status ) ) {
            try {
                let bodyData: string | null = null;

                if ( props.signOperation === 'up' ) {
                    bodyData = JSON.stringify({
                        sign: formProccesingData
                    });

                    const res: Response = await fetch(`${ environment.apiServerURL }/sign/up`, {
                        method: 'POST',
                        body: bodyData
                    });

                    if ( res.status === 200 ) {
                        router.replace('/sign/in');
                    } else bodyContext.modal.setData({
                        isOpen: true,
                        props: {
                            title: 'Add Translation',
                            type: 'error'
                        }
                    });
                } else {
                    bodyData = JSON.stringify({
                        sign: {
                            login: formProccesingData.clientLogin,
                            password: formProccesingData.clientPassword
                        }
                    });

                    const res: Response = await fetch(`${ environment.apiServerURL }/sign/in`, {
                        method: 'PUT',
                        body: bodyData,
                        headers: { 'Accept': 'text/plain' }
                    });

                    if ( res.status === 200 ) {
                        const access_token: string = await res.text();
                        localStorage.setItem('access_token', access_token);

                        router.replace('/');
                    } else bodyContext.modal.setData({
                        isOpen: true,
                        props: {
                            title: 'Add Translation',
                            type: 'error'
                        }
                    });
                }
            } catch {
                bodyContext.modal.setData({
                    isOpen: true,
                    props: {
                        title: 'Add Translation',
                        type: 'error'
                    }
                });
            }
        }
    }, [
        bodyContext.modal,
        formProccesingData,
        props.signOperation,
        router
    ]);

    /* function passwordVisibleSwitchListener (): void {
        const inputPasswordElement: HTMLInputElement = inputPasswordElementRef.current!;
        const inputPasswordElementType: 'password' | 'text' = inputPasswordElement.type as 'password' | 'text';

        inputPasswordElement.type = inputPasswordElementType === 'password' ? 'text' : 'password';
    } */
    const passwordVisibleSwitchListener = useCallback(() => {
        const inputPasswordElement: HTMLInputElement = inputPasswordElementRef.current!;
        const inputPasswordElementType: 'password' | 'text' = inputPasswordElement.type as 'password' | 'text';

        inputPasswordElement.type = inputPasswordElementType === 'password' ? 'text' : 'password';
    }, []);

    /* function formControlChangeListener (this: HTMLInputElement): void {
        const loginPattern: RegExp = /^[a-zA-Z](.[a-zA-Z0-9_-]*){4,}$/;
        const passwordPattern: RegExp = /(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{6,}/g;
        const emailPattern: RegExp = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

        const currentValue: string = this.value;

        switch ( this.id ) {
            case 'inputLogin': {
                formDataValidation(this.id, currentValue, loginPattern);

                break;
            }

            case 'inputPassword': {
                formDataValidation(this.id, currentValue, passwordPattern);

                break;
            }

            case 'inputFullName': {
                formDataValidation(this.id, currentValue);

                break;
            }

            case 'inputEmail': {
                formDataValidation(this.id, currentValue, emailPattern);

                break;
            }
        }
    } */

    /* function formDataValidation (inputElementId: string, inputValue: string, testPattern?: RegExp) {
        const clientDataType: string = inputElementId.substring(5);
        const lowerCaseDataType: string = clientDataType[0].toLowerCase() + clientDataType.substring(1);

        if ( testPattern ? testPattern.test(inputValue) : ( inputValue.length >= 3 && inputValue.length <= 25 ) ) {

            setFormProccesingData({ 
                ['client' + clientDataType]: inputValue,
                validationStatus: { [lowerCaseDataType]: true }
            });
        } else {
            setFormProccesingData({
                validationStatus: { [lowerCaseDataType]: false }
            });

            errorBlockVisualityChange(lowerCaseDataType + 'ErrorMessageBlock');
        }

        const signFormSubmitButton: HTMLButtonElement = signFormSubmitButtonRef.current!;

        if ( Object.values(formProccesingData.validationStatus!).every(status => status ) ) {
            signFormSubmitButton.classList.remove('disabled');
        } else signFormSubmitButton.classList.add('disabled');
    } */
    
    function errorBlockVisualityChange (blockId: string): void {
        const errorBlock: HTMLDivElement | null | undefined = errorMessageBlockElementsRef.current.find(blockEl => blockEl!.id === blockId);
        if ( errorBlock ) {
            if ( errorBlock.classList.contains('visually-hidden') ) errorBlock.classList.replace('visually-hidden', '');
            else errorBlock.classList.add('visually-hidden');
        }
    }

    const formDataValidation = useCallback(( inputElementId: string, inputValue: string, testPattern?: RegExp ) => {
        const clientDataType: string = inputElementId.substring(5);
        const lowerCaseDataType: string = clientDataType[0].toLowerCase() + clientDataType.substring(1);

        if ( testPattern ? testPattern.test(inputValue) : ( inputValue.length >= 3 && inputValue.length <= 25 ) ) {

            setFormProccesingData({ 
                ['client' + clientDataType]: inputValue,
                validationStatus: { [lowerCaseDataType]: true }
            });
        } else {
            setFormProccesingData({
                validationStatus: { [lowerCaseDataType]: false }
            });

            errorBlockVisualityChange(lowerCaseDataType + 'ErrorMessageBlock');
        }

        const signFormSubmitButton: HTMLButtonElement = signFormSubmitButtonRef.current!;

        if ( Object.values(formProccesingData.validationStatus!).every(status => status ) ) {
            signFormSubmitButton.classList.remove('disabled');
        } else signFormSubmitButton.classList.add('disabled');
    }, [ formProccesingData.validationStatus ]);

    const formControlChangeListener = useCallback(( ev: Event ) => {
        const currentElement: HTMLInputElement = ev.currentTarget as HTMLInputElement; ///////////////////// NEW /////////////////
        const currentValue: string = currentElement.value;

        switch ( currentElement.id ) {
            case 'inputLogin': {
                const loginPattern: RegExp = /^[a-zA-Z](.[a-zA-Z0-9_-]*){4,}$/;

                formDataValidation(currentElement.id, currentValue, loginPattern);

                break;
            }

            case 'inputPassword': {
                const passwordPattern: RegExp = /(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{6,}/g;

                formDataValidation(currentElement.id, currentValue, passwordPattern);

                break;
            }

            case 'inputFullName': {
                formDataValidation(currentElement.id, currentValue);

                break;
            }

            case 'inputEmail': {
                const emailPattern: RegExp = /^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
                
                formDataValidation(currentElement.id, currentValue, emailPattern);

                break;
            }
        }
    }, [ formDataValidation ]);

    /* function errorBlockVisualityChange (blockId: string): void {
        const errorBlock: HTMLDivElement | null | undefined = errorMessageBlockElementsRef.current.find(blockEl => blockEl!.id === blockId);
        if ( errorBlock ) {
            if ( errorBlock.classList.contains('visually-hidden') ) errorBlock.classList.replace('visually-hidden', '');
            else errorBlock.classList.add('visually-hidden');
        }
    } */

    /* function formControlListenersRegistration (operation: 'add' | 'remove'): void {
        Array.from(document.querySelectorAll<HTMLInputElement>('.form-control')).forEach(( inputEl, index ) => {
            formControlInputElementsRef.current[index] = inputEl;

            if ( operation === 'add' ) formControlInputElementsRef.current[index].addEventListener('change', formControlChangeListener);
            else formControlInputElementsRef.current[index].removeEventListener('change', formControlChangeListener);
        });
    } */
    const formControlListenersRegistration: ( operation: 'add' | 'remove' ) => void = useCallback(( operation: 'add' | 'remove' ) => {
        Array.from(document.querySelectorAll<HTMLInputElement>('.form-control')).forEach(( inputEl, index ) => {
            formControlInputElementsRef.current[index] = inputEl;

            if ( operation === 'add' ) formControlInputElementsRef.current[index].addEventListener('change', formControlChangeListener);
            else formControlInputElementsRef.current[index].removeEventListener('change', formControlChangeListener);
        });
    }, [ formControlChangeListener ]);





    const formListeners: RefObject<{
        formControlListenersRegistration: ( operation: 'add' | 'remove' ) => void;
        formControlChangeListener: ( ev: Event ) => void;
        signFormSubmitListener: () => Promise<void>;
    }> = useRef({ formControlListenersRegistration, formControlChangeListener, signFormSubmitListener });

    useEffect(() => {
        formListeners.current = { formControlListenersRegistration, formControlChangeListener, signFormSubmitListener };

        formElementRef.current = document.querySelector('#signForm')!;
        inputPasswordElementRef.current = document.querySelector('#inputPassword')!;
        passwordSwitchCheckboxElementRef.current = document.querySelector('#passwordVisibleSwitchCheck')!;

        formListeners.current.formControlListenersRegistration('add');

        Array.from(document.querySelectorAll<HTMLDivElement>('.errorMessageBlockElementsRef')).forEach(( blockEl, index ) => {
            errorMessageBlockElementsRef.current[index] = blockEl;
        });

        signFormSubmitButtonRef.current = document.querySelector('#signFormSubmitButton');

        formElementRef.current.addEventListener('submit', formListeners.current.signFormSubmitListener);
        passwordSwitchCheckboxElementRef.current.addEventListener('change', passwordVisibleSwitchListener);

        return () => {
            formListeners.current.formControlListenersRegistration('remove');
            formElementRef.current!.removeEventListener('submit', formListeners.current.signFormSubmitListener);
            passwordSwitchCheckboxElementRef.current!.removeEventListener('change', passwordVisibleSwitchListener);
        }
    }, [
        formControlListenersRegistration, 
        formControlChangeListener, 
        signFormSubmitListener, 
        passwordVisibleSwitchListener
    ]);

    return null;
}