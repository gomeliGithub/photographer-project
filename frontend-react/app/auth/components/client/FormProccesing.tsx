'use client';

// import { useRouter } from "next/router";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import type { RefObject } from "react";
import type { JSX } from "react/jsx-runtime";

// import { useAppDispath } from "@/app/redux/store";
// import { modalSlice } from "@/app/redux/slices/modalSlice";

import { useFormListener } from "./hooks/useFormListener";
import { useFormControlListeners } from "./hooks/useFormControlListeners";

import type { IFormProccesingProps, IFormProccesingState } from "@photographer-project/types";

//import { environment } from "@/app/environment";

export default function FormProccesing (props: IFormProccesingProps): JSX.Element | null {
    // const router = useRouter();
    
    // const formElementRef: RefObject<HTMLFormElement | null> = useRef<HTMLFormElement | null>(null);
    const inputPasswordElementRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement | null>(null);
    const passwordSwitchCheckboxElementRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement | null>(null);
    // const formControlInputElementsRef: RefObject<(HTMLInputElement | null)[]> = useRef<(HTMLInputElement | null)[]>([]);
    const errorMessageBlockElementsRef: RefObject<(HTMLDivElement | null)[]> = useRef<(HTMLDivElement | null)[]>([]);
    const signFormSubmitButtonRef: RefObject<HTMLButtonElement | null> = useRef<HTMLButtonElement | null>(null);

    const [ formData, setFormData ] = useState<IFormProccesingState>({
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

    // const dispatch = useAppDispath();

    const errorBlockVisualityChange = useCallback((blockId: string) => {
        const errorBlock: HTMLDivElement | null | undefined = errorMessageBlockElementsRef.current.find(blockEl => blockEl!.id === blockId);
        if ( errorBlock ) {
            if ( errorBlock.classList.contains('visually-hidden') ) errorBlock.classList.replace('visually-hidden', '');
            else errorBlock.classList.add('visually-hidden');
        }
    }, []);

    const formDataValidation = useCallback(( inputElementId: string, inputValue: string, testPattern?: RegExp ) => {
        const clientDataType: string = inputElementId.substring(5);
        const lowerCaseDataType: string = clientDataType[0].toLowerCase() + clientDataType.substring(1);

        if ( testPattern ? testPattern.test(inputValue) : ( inputValue.length >= 3 && inputValue.length <= 25 ) ) {

            setFormData({ 
                ['client' + clientDataType]: inputValue,
                validationStatus: { [lowerCaseDataType]: true }
            });
        } else {
            setFormData({
                validationStatus: { [lowerCaseDataType]: false }
            });

            errorBlockVisualityChange(lowerCaseDataType + 'ErrorMessageBlock');
        }

        const signFormSubmitButton: HTMLButtonElement = signFormSubmitButtonRef.current!;

        if ( Object.values(formData.validationStatus!).every(status => status ) ) {
            signFormSubmitButton.classList.remove('disabled');
        } else signFormSubmitButton.classList.add('disabled');
    }, [ formData.validationStatus, errorBlockVisualityChange ]);

    const formControlChangeListener = useCallback(( ev: Event ) => {
        const currentElement: HTMLInputElement | null = ev.currentTarget as HTMLInputElement | null;
        if ( currentElement ) {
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
        }
    }, [ formDataValidation ]);

    /*
    const signFormSubmitListener = useEffectEvent(async () => {
        if ( Object.values(formData.validationStatus!).every(status => status ) ) {
            try {
                let bodyData: string | null = null;

                if ( props.signOperation === 'up' ) {
                    bodyData = JSON.stringify({
                        sign: formData
                    });

                    const res: Response = await fetch(`${ environment.apiServerURL }/sign/up`, {
                        method: 'POST',
                        body: bodyData
                    });

                    if ( res.status === 200 ) {
                        await router.replace('/sign/in');
                    } else {
                        dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
                    }
                } else {
                    bodyData = JSON.stringify({
                        sign: {
                            login: formData.clientLogin,
                            password: formData.clientPassword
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

                        await router.replace('/');
                    } else {
                        dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
                    }
                }
            } catch {
                dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
            }
        }
    });
    */

    const passwordVisibleSwitchListener = useEffectEvent(() => {
        const inputPasswordElement: HTMLInputElement = inputPasswordElementRef.current!;
        const inputPasswordElementType: 'password' | 'text' = inputPasswordElement.type as 'password' | 'text';

        inputPasswordElement.type = inputPasswordElementType === 'password' ? 'text' : 'password';
    });

    /*
    const formControlListenersRegistration: ( operation: 'add' | 'remove' ) => void = useEffectEvent(( operation: 'add' | 'remove' ) => {
        Array.from(document.querySelectorAll<HTMLInputElement>('.form-control')).forEach(( inputEl, index ) => {
            formControlInputElementsRef.current[index] = inputEl;

            if ( operation === 'add' ) formControlInputElementsRef.current[index].addEventListener('change', formControlChangeListener);
            else formControlInputElementsRef.current[index].removeEventListener('change', formControlChangeListener);
        });
    });
    */

    useFormListener(props.signOperation, formData);
    useFormControlListeners(formControlChangeListener);

    useEffect(() => {
        // formElementRef.current = document.querySelector('#signForm');

        inputPasswordElementRef.current = document.querySelector('#inputPassword')!;
        passwordSwitchCheckboxElementRef.current = document.querySelector('#passwordVisibleSwitchCheck')!;

        // formControlListenersRegistration('add');
        // formElementRef.current?.addEventListener('submit', () => signFormSubmitListener);

        Array.from(document.querySelectorAll<HTMLDivElement>('.errorMessageBlockElementsRef')).forEach(( blockEl, index ) => {
            errorMessageBlockElementsRef.current[index] = blockEl;
        });

        signFormSubmitButtonRef.current = document.querySelector('#signFormSubmitButton');

        passwordSwitchCheckboxElementRef.current.addEventListener('change', passwordVisibleSwitchListener);

        return () => {
            // formControlListenersRegistration('remove');
            // formElementRef.current?.removeEventListener('submit', () => signFormSubmitListener);
            passwordSwitchCheckboxElementRef.current!.removeEventListener('change', passwordVisibleSwitchListener);
        }
    }, []);

    return null;
}