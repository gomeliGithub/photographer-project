'use client';

import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { TValidationStatus } from "@photographer-project/types";

export function useFormListener (signOperation: 'up' | 'in'): void {
    const formElementRef: RefObject<HTMLFormElement | null> = useRef<HTMLFormElement | null>(null);

    const currentValidationStatus: TValidationStatus = useStoreSelectors('signForm', 'validationStatus');

    const { clientSignUpOrIn } = useStoreActions();

    const signFormSubmitListener = useEffectEvent(async () => {
        if ( Object.values(currentValidationStatus).every(status => status) ) {
            clientSignUpOrIn(signOperation);
        }
    });

    useEffect(() => {
        formElementRef.current = document.querySelector('#signForm');
        formElementRef.current?.addEventListener('submit', () => signFormSubmitListener);

        return () => {
            formElementRef.current?.removeEventListener('submit', () => signFormSubmitListener);
        };
    }, []);
}