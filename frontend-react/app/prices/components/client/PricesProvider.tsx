'use client';

import { useState } from "react";
import { type JSX } from "react/jsx-runtime";

import { PricesContext } from "@/app/prices/contexts/PricesContext";

import { Image_photography_types } from "@photographer-project/types";

export default function PricesProvider ({ children }: { children: React.ReactNode }): JSX.Element {
    const [ selectedPhotographyType, setSelectedPhotographyType ] = useState<Image_photography_types | null>(null);
    const [ sendOrderFormIsShow, setSendOrderFormIsShow ] = useState(false);

    return (
        <PricesContext.Provider value={{
            selectedPhotographyType: {
                currentValue: selectedPhotographyType,
                setValue: setSelectedPhotographyType
            },
            sendOrderForm: {
                isShow: sendOrderFormIsShow,
                setIsShow: setSendOrderFormIsShow
            }
        }}>
            { children }
        </PricesContext.Provider>
    );
}