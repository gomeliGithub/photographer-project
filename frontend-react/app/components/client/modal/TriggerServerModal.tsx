'use client';

import { useContext, useEffect } from 'react';

import { BodyContext } from "@/app/contexts/BodyContext";

import { IBodyContext, IModalProps } from '@photographer-project/types';

export default function TriggerServerModal (modalProps: IModalProps): null {
    const bodyContext: IBodyContext = useContext(BodyContext);

    const { data, setData } = bodyContext.modal;

    const propsString: string = JSON.stringify(modalProps);
    const currentContextPropsString: string = JSON.stringify(data.props);

    useEffect(() => {
        if ( data.isOpen && currentContextPropsString === propsString ) {
            return;
        }

        setData(prevState => ({
            ...prevState,
            isOpen: true,
            props: modalProps
        }));
    }, [ data.isOpen, currentContextPropsString, propsString, setData, modalProps ]);

    return null;
}