'use client';

import type { JSX } from "react/jsx-runtime";
import { Button, Modal } from "react-bootstrap";

import { useStoreSelectors } from '@/app/common/hooks/useStoreSelectors';
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { IModalProps } from "@photographer-project/types";

export default function ModalComponent ({
    title,
    type,
    body,
    closeButton,
    confirmButton
}: IModalProps): JSX.Element | null {
    const isShow: boolean = useStoreSelectors('modal', 'isOpen');
    const { closeModal } = useStoreActions();

    function closeListener (): void {
        closeModal();

        closeButton?.listener?.();
        closeButton?.externalListener?.();
    }

    function confirmListener (): void {
        closeModal();

        confirmButton?.listener?.();
    }

    return (
        <Modal
            show={ isShow }
            size="lg"
            aria-labelledby="modal-title"
            centered
            onHide={ closeListener }
        >
            <Modal.Header closeButton>
                <Modal.Title className={ `fs-5 p-2 rounded-pill shadow user-select-none
                    ${ type === 'success' ? 'text-success' : '' }
                    ${ type === 'warning' ? 'text-warning' : '' }
                    ${ type === 'error' ? 'text-danger' : '' }
                ` } id='modal-title'>
                    { type === 'success' ? <i className='bi bi-info-circle-fill'></i> : null }
                    { type === 'warning' ? <i className='bi bi-exclamation-triangle-fill'></i> : null }
                    { type === 'error' ? <i className='bi bi-exclamation-circle-fill'></i> : null }
                    { title }
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                { 
                    type === 'success' 
                    ? 

                        <div>
                            <p className='text-success'>
                                { body }
                            </p>
                        </div>

                    : 

                    null
                }
                { 
                    type === 'warning' 
                    ? 

                        <div>
                            <p className='text-warning'>
                                { body }
                            </p>
                        </div>
                
                    : 

                    null
                }
                { 
                    type === 'error' 
                    ? 

                        <div>
                            <p className='text-danger'>
                                { body }
                            </p>
                        </div>
                    
                    : 

                    null
                }
            </Modal.Body>
            <Modal.Footer>
                {
                    closeButton
                    ?

                        <Button onClick={ closeListener }>
                            { closeButton.caption }
                        </Button>

                    :

                    null
                }
                {
                    confirmButton
                    ?

                        <Button onClick={ confirmListener }>
                            { confirmButton.caption }
                        </Button>

                    :

                    null
                }
            </Modal.Footer>
        </Modal>
    );
}