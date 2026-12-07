'use client';

import type { JSX } from "react/jsx-runtime";

import { useStoreActions } from "@/app/components/client/hooks/useStoreActions";

export default function OrderButtonContainer (): JSX.Element {
    const { sendOrderFormIsShowed } = useStoreActions();

    function changeSendOrderFormAnimationState (): void {
        sendOrderFormIsShowed();
    }

    return (
        <div className='text-center w-100 mt-3' id="orderButtonContainer">
            <button type='button' className='btn btn-outline-success btn-lg' id='orderButton'
                onClick={ changeSendOrderFormAnimationState }
            >
                Add Translation
            </button>
        </div>
    );
}