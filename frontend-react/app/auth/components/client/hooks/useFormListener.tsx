'use client';

import { useRouter } from "next/router";
import { useEffect, useEffectEvent, useRef } from "react";
import type { RefObject } from "react";

import { useStoreActions } from "@/app/components/client/hooks/useStoreActions";

import type { IFormProccesingState } from "@photographer-project/types";

import { environment } from "@/app/environment";

export function useFormListener (signOperation: 'up' | 'in', formData: IFormProccesingState): void {
    const router = useRouter();

    const formElementRef: RefObject<HTMLFormElement | null> = useRef<HTMLFormElement | null>(null);

    const { openModal } = useStoreActions();

    const signFormSubmitListener = useEffectEvent(async () => {
        if ( Object.values(formData.validationStatus!).every(status => status ) ) {
            try {
                let bodyData: string | null = null;

                if ( signOperation === 'up' ) {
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
                        openModal({ title: 'Add Translation', type: 'error' });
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
                        openModal({ title: 'Add Translation', type: 'error' });
                    }
                }
            } catch {
                openModal({ title: 'Add Translation', type: 'error' });
            }
        }
    });

    useEffect(() => {
        formElementRef.current = document.querySelector('#signForm');
        formElementRef.current?.addEventListener('submit', () => signFormSubmitListener);

        return () => {
            formElementRef.current?.removeEventListener('submit', () => signFormSubmitListener);
        };
    }, [ signOperation, formData ]);
}