'use client';

import { useContext } from "react";
import { type JSX } from "react/jsx-runtime";

import { PricesContext } from "@/app/prices/contexts/PricesContext";

import { IPricesContext } from "@photographer-project/types";

export default function OrderButtonContainer (): JSX.Element {
    const pricesContext: IPricesContext = useContext(PricesContext);

    function changeSendOrderFormAnimationState (): void {
        pricesContext.sendOrderForm.setIsShow!(true);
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