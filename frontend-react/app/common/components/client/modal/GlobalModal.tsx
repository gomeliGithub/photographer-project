'use client';

import type { JSX } from 'react/jsx-runtime';

import { useStoreSelectors } from '@/app/common/hooks/useStoreSelectors';

import ModalComponent from './ModalComponent';

import type { IModalProps } from '@photographer-project/types';

export default function GlobalModal (): JSX.Element | null {
    const modalIsOpen: boolean = useStoreSelectors('modal', 'isOpen');
    const modalProps: IModalProps | null = useStoreSelectors('modal', 'props');

    if ( !modalIsOpen || !modalProps ) return null;

    return <ModalComponent { ...modalProps } />;
}