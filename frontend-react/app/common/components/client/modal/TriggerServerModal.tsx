'use client';

import { useEffect } from 'react';

import { useStoreSelectors } from '@/app/common/hooks/useStoreSelectors';
import { useStoreActions } from '@/app/common/hooks/useStoreActions';

import type { IModalProps } from '@photographer-project/types';

export default function TriggerServerModal (modalProps: IModalProps): null {
    const modalIsOpen: boolean = useStoreSelectors('modal', 'isOpen');
    const sliceModalProps: IModalProps | null = useStoreSelectors('modal', 'props');
    const { openModal, closeModal } = useStoreActions();

    const propsString: string = JSON.stringify(modalProps);
    const currentContextPropsString: string = JSON.stringify(sliceModalProps);

    useEffect(() => {
        if ( modalIsOpen && currentContextPropsString === propsString ) {
            return;
        }

        openModal(modalProps);

        return () => {
            closeModal();
        }
    }, [ modalIsOpen, currentContextPropsString, propsString, openModal, closeModal, modalProps ]);

    return null;
}