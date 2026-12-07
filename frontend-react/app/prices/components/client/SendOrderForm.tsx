'use client';

import { useRef, useState } from "react";
import type { RefObject, SyntheticEvent } from "react";
import type { JSX } from "react/jsx-runtime";

import TooltipComponent from "@/app/components/client/TooltipComponent";

import { useStoreSelectors } from "@/app/components/client/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/components/client/hooks/useStoreActions";

import type { Image_photography_types, ISendOrderFormState } from "@photographer-project/types";

import { environment } from "@/app/environment";

import styles from "@/app/prices/prices.module.css";

export default function SendOrderForm (): JSX.Element {
    const sendOrderFormContainerRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement | null>(null);

    const selectedPhotographyType: Image_photography_types | null = useStoreSelectors('prices', 'selectedPhotographyType');
    const sendOrderFormIsShow: boolean = useStoreSelectors('prices', 'sendOrderFormIsShow');

    const { openModal } = useStoreActions();

    const [ sendOrderFormData, setSendOrderFormData ] = useState<ISendOrderFormState>({
        orderType: {
            value: 'consultation',
            validationStatus: false
        },
        phoneNumber: {
            value: null,
            validationStatus: false
        },
        orderComment: {
            value: null,
            validationStatus: false
        }
    });

    async function sendOrder (): Promise<void> {
        if ( checkFormValidationStatus() ) {
            try {
                const bodyData: string = JSON.stringify({
                    client: {
                        imagePhotographyType: selectedPhotographyType,
                        orderType: sendOrderFormData.orderType.value,
                        clientPhoneNumber: sendOrderFormData.phoneNumber.value,
                        comment: sendOrderFormData.orderComment.value
                    }
                });

                const res: Response = await fetch(`${ environment.apiServerURL }/client/createOrder`, {
                    method: 'POST',
                    body: bodyData
                });

                if ( res.status === 200 ) {
                    openModal({ title: 'Add Translation', type: 'success' });
                } else {
                    openModal({ title: 'Add Translation', type: 'error' });
                }
            } catch {
                openModal({ title: 'Add Translation', type: 'error' });
            }
        }
    }
    
    function changeSendOrderFormAnimationState (): void {
        const sendFormContainer: HTMLDivElement = sendOrderFormContainerRef.current!;

        if ( sendFormContainer.classList.contains('hide') ) {
            sendFormContainer.classList.replace('hide', 'show');
            sendFormContainer.classList.replace('position-absolute', 'position-relative');
        } else {
            sendFormContainer.classList.replace('show', 'hide');
            sendFormContainer.classList.replace('position-relative', 'position-absolute');
        }
    }

    function renderAlertBlock (messageText: string): JSX.Element {
        return (
            <div className={ `alert alert-danger ${ styles.alertOverride }` }>
                { messageText }
            </div>
        );
    }

    function formFieldsInputListener (e: SyntheticEvent): void {
        const currentFieldElement: HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement = e.target as HTMLSelectElement | HTMLInputElement | HTMLTextAreaElement;

        switch ( true ) {
            case ( currentFieldElement instanceof HTMLSelectElement ): {
                if ( currentFieldElement.value in [ 'consultation', 'full' ] ) setCurrentFormFieldsValues('orderType', currentFieldElement.value, true);
                else setCurrentFormFieldsValues('orderType', currentFieldElement.value, false);

                break;
            }
            case ( currentFieldElement instanceof HTMLInputElement ): {
                const phoneNumberPattern: RegExp = /(?:\+|\d)[\d\-\(\) ]{9,}\d/g;
                if ( phoneNumberPattern.test(currentFieldElement.value) ) setCurrentFormFieldsValues('phoneNumber', currentFieldElement.value, true);
                else setCurrentFormFieldsValues('phoneNumber', currentFieldElement.value, false);

                break;
            }
            case ( currentFieldElement instanceof HTMLTextAreaElement ): {
                if ( currentFieldElement.value.length <= 30 ) setCurrentFormFieldsValues('orderComment', currentFieldElement.value, true);
                else setCurrentFormFieldsValues('orderComment', currentFieldElement.value, false);
                
                break;
            }
        }
    }

    function setCurrentFormFieldsValues (fieldType: string, value: 'consultation' | 'full' | string, validationStatus: boolean): void {
        setSendOrderFormData(prevState => ({ 
            ...prevState, 
            [fieldType]: { 
                value,
                validationStatus
            } 
        }));
    }

    function checkFormValidationStatus (): boolean {
        return ( Object.values(sendOrderFormData) as { value: 'consultation' | 'full' | string; validationStatus: boolean }[] ).every(fieldData => fieldData.validationStatus);
    }

    return (
        <div className={ `d-flex flex-column w-50 my-2 position-absolute visible overflow-y-auto pe-auto ${ sendOrderFormIsShow ? 'show' : 'hide' }` }
            ref={ sendOrderFormContainerRef }
            id="sendOrderForm"
        >
            <button type='button' className='btn-close mb-1 align-self-end' aria-label='Close' onClick={ changeSendOrderFormAnimationState } />
            <form className='' onSubmit={ () => void sendOrder() }>
                <div className='form-group form-floating mb-3'>
                    <select className='form-control form-select' id='inputType' onInput={ formFieldsInputListener }>
                        <option value='consultation' defaultValue='consultation'>
                            Add Translation
                        </option>
                        <option value='full'>
                            Add Translation
                        </option>
                    </select>
                    <label className='form-label text-wrap'>
                        Add Translation
                    </label>
                    { sendOrderFormData.orderType.validationStatus ? renderAlertBlock('Add Translation') : null }
                </div>
                <div className='form-group form-floating mb-3'>
                    <TooltipComponent
                        text={ 'Add Translation' }
                        placement={ 'top' }
                        bodyElement={
                            <input type='tel' className='form-control' id='inputPhoneNumber' onInput={ formFieldsInputListener } />
                        }
                    />
                    <label className='form-label text-wrap'>
                        Add Translation
                    </label>
                    { sendOrderFormData.phoneNumber.validationStatus ? renderAlertBlock('Add Translation') : null }
                </div>
                <div className='form-group form-floating mb-3'>
                    <TooltipComponent
                        text={ 'Add Translation' }
                        placement={ 'top' }
                        bodyElement={
                            <textarea className='form-control' id='inputComment' rows={ 8 } maxLength={ 800 } onInput={ formFieldsInputListener } />
                        }
                    />
                    <label className='form-label text-wrap'>
                        Add Translation
                    </label>
                </div>
                <div className='form-group text-center'>
                    <button className={ `btn btn-primary ${ !checkFormValidationStatus() ? 'disabled' : '' }` }>
                        Add Translation
                    </button>
                </div>
            </form>
        </div>
    );
}