'use client';

import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";

export function useFormControlListeners (listener: ( ev: Event ) => void): void {
    const formControlInputElementsRef: RefObject<(HTMLInputElement | null)[]> = useRef<(HTMLInputElement | null)[]>([]);
    
    const formControlListenersRegistration: ( operation: 'add' | 'remove' ) => void = useEffectEvent(( operation: 'add' | 'remove' ) => {
        Array.from(document.querySelectorAll<HTMLInputElement>('.form-control')).forEach(( inputEl, index ) => {
            formControlInputElementsRef.current[index] = inputEl;
    
            if ( operation === 'add' ) formControlInputElementsRef.current[index].addEventListener('change', listener);
            else formControlInputElementsRef.current[index].removeEventListener('change', listener);
        });
    });

    useEffect(() => {
        formControlListenersRegistration('add');

        return () => {
            formControlListenersRegistration('remove');
        };
    }, [ listener ]);
}