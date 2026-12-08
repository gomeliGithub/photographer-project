'use client';

import { useEffect, useEffectEvent } from 'react';
import type { JSX } from 'react';

import { useStoreSelectors } from './common/hooks/useStoreSelectors';
import { useStoreActions } from './common/hooks/useStoreActions';

import ModalComponent from './common/components/client/modal/ModalComponent';

import type { IGlobalErrorBoundaryProps } from '@photographer-project/types';

export default function GlobalErrorBoundary ({
    error,
    reset
}: IGlobalErrorBoundaryProps): JSX.Element {
    const modalIsOpen: boolean = useStoreSelectors('modal', 'isOpen');
    const { closeModal } = useStoreActions();

    const checkAnotherModalIsOpen = useEffectEvent(() => {
        if ( modalIsOpen ) closeModal();
    });

    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error);

        checkAnotherModalIsOpen();
    }, [ error ]);

    return (
        <div className='error-boundary'>
            <ModalComponent
                title='Add Translation'
                type='error'
                closeButton={ { caption: 'Add Translation' , externalListener: () => reset() } }
            />
        </div>
    )
}