'use client';

import { useContext } from 'react';
import { type JSX } from 'react/jsx-runtime';

import { BodyContext } from "@/app/contexts/BodyContext";

import ModalComponent from './ModalComponent';

import { IBodyContext } from '@photographer-project/types';

export default function GlobalModal (): JSX.Element | null {
    const bodyContext: IBodyContext = useContext(BodyContext);

    if ( !bodyContext.modal.data.isOpen ) return null;

    return <ModalComponent { ...bodyContext.modal.data.props! } internalCloseListener={ bodyContext.modal.closeListener } />;
}