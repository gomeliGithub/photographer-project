'use client';

import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { TClientAuthData, TValidationStatus } from "@photographer-project/types";

export function useFormControlListeners (): void {
    const formControlInputElementsRef: RefObject<( HTMLInputElement | null )[]> = useRef<( HTMLInputElement | null )[]>([]);
    const errorMessageBlockElementsRef: RefObject<( HTMLDivElement | null )[]> = useRef<( HTMLDivElement | null )[]>([]);
    const signFormSubmitButtonRef: RefObject<HTMLButtonElement | null> = useRef<HTMLButtonElement | null>(null);

    const currentValidationStatus: TValidationStatus = useStoreSelectors('signForm', 'validationStatus');
    const { clientAuthData, validationStatus } = useStoreActions();

    function errorBlockVisualityChange (blockId: string): void {
        const errorBlock: HTMLDivElement | null | undefined = errorMessageBlockElementsRef.current.find(blockEl => blockEl!.id === blockId);
        if ( errorBlock ) {
            if ( errorBlock.classList.contains('visually-hidden') ) errorBlock.classList.replace('visually-hidden', '');
            else errorBlock.classList.add('visually-hidden');
        }
    }

    function formDataValidation ( inputElementId: string, inputValue: string, testPattern?: RegExp ) {
        const clientDataType: string = inputElementId.substring(5);
        const lowerCaseDataType: string = clientDataType[0].toLowerCase() + clientDataType.substring(1);

        const clientAuthDataPropName: keyof TClientAuthData = ( 'client' + clientDataType ) as keyof TClientAuthData;
        const validationStatusPropName: keyof TValidationStatus = lowerCaseDataType as keyof TValidationStatus;
    
        if ( testPattern ? testPattern.test(inputValue) : ( inputValue.length >= 3 && inputValue.length <= 25 ) ) {
    
            clientAuthData({ prop: clientAuthDataPropName, newPropValue: inputValue });
            validationStatus({ prop: validationStatusPropName, newPropValue: true });
        } else {
            validationStatus({ prop: validationStatusPropName, newPropValue: false });
    
            errorBlockVisualityChange(lowerCaseDataType + 'ErrorMessageBlock');
        }
    
        const signFormSubmitButton: HTMLButtonElement | null = signFormSubmitButtonRef.current;
        if ( signFormSubmitButton ) {
            if ( Object.values(currentValidationStatus).every(status => status ) ) {
                signFormSubmitButton.classList.remove('disabled');
            } else signFormSubmitButton.classList.add('disabled');
        }
    };
    
    function formControlChangeListener ( ev: Event ) {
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
    }

    function setErrorMessageBlockElementsRef (): void {
        Array.from(document.querySelectorAll<HTMLDivElement>('.errorMessageBlockElementsRef')).forEach(( blockEl, index ) => {
            errorMessageBlockElementsRef.current[index] = blockEl;
        });
    }
    
    const formControlListenersRegistration: ( operation: 'add' | 'remove' ) => void = useEffectEvent(( operation: 'add' | 'remove' ) => {
        Array.from(document.querySelectorAll<HTMLInputElement>('.form-control')).forEach(( inputEl, index ) => {
            formControlInputElementsRef.current[index] = inputEl;
    
            if ( operation === 'add' ) formControlInputElementsRef.current[index].addEventListener('change', formControlChangeListener);
            else formControlInputElementsRef.current[index].removeEventListener('change', formControlChangeListener);
        });
    });

    useEffect(() => {
        signFormSubmitButtonRef.current = document.querySelector('#signFormSubmitButton');

        setErrorMessageBlockElementsRef();
        formControlListenersRegistration('add');

        return () => {
            formControlListenersRegistration('remove');
        };
    }, []);
}