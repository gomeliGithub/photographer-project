'use client';

import { useRef } from "react";
import type { RefObject, SyntheticEvent } from "react";
import type { JSX } from "react/jsx-runtime";

import type { IPasswordFieldContainerProps } from "@photographer-project/types";

export default function PasswordContainerFields (props: IPasswordFieldContainerProps): JSX.Element {
    const { signOperation } = props;

    const inputPasswordElementRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement | null>(null);

    function passwordVisibleSwitchListener (e: SyntheticEvent): void {
        const inputPasswordElement: HTMLInputElement = e.currentTarget as HTMLInputElement;
        const inputPasswordElementType: 'password' | 'text' = inputPasswordElement.type as 'password' | 'text';
        
        inputPasswordElement.type = inputPasswordElementType === 'password' ? 'text' : 'password';
    }

    return (
        <>
            <div className='form-floating'>
                <input className='form-control' type='password' id="inputPassword" placeholder="password"
                    ref={ inputPasswordElementRef }
                />
                <label className='form-label text-wrap'>
                    { signOperation === 'up' ? 'Add Translation' : 'Add Translation' }
                </label>
                <div className='alert alert-danger errorMessageBlock' id="passwordErrorMessageBlock">
                    Add Translation
                </div>
            </div>
            <div className={ `form-check form-switch align-self-center text-center ms-2 ${ signOperation === 'up' ? 'me-1' : '' }` }>
                <input className='form-check-input' type="checkbox" role="switch" id="passwordVisibleSwitchCheck"
                    onChange={ passwordVisibleSwitchListener }
                />
                <label className='form-check-label'>
                    Add Translation
                </label>
            </div>
        </>
    );
}