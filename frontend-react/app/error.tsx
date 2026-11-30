'use client';

import { type JSX, useEffect } from 'react';

import ModalComponent from './components/client/modal/ModalComponent';

import { IGlobalErrorBoundaryProps } from '@photographer-project/types';

export default function GlobalErrorBoundary ({
    error,
    retry
}: IGlobalErrorBoundaryProps): JSX.Element {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error(error)
    }, [ error ]);

    return (
        <div className='error-boundary'>
            <ModalComponent
                title='Add Translation'
                type='error'
                internalCloseListener={ () => retry() }
            />
        </div>
    )
}