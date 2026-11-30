'use client';

import { type Context, createContext, type Dispatch, type SetStateAction } from "react";

import { Image_photography_types, IPricesContext } from "@photographer-project/types";

export const PricesContext: Context<IPricesContext> = createContext({
    selectedPhotographyType: {
        currentValue: null as Image_photography_types | null,
        setValue: null as Dispatch<SetStateAction<Image_photography_types | null>> | null
    },
    sendOrderForm: {
        isShow: false,
        setIsShow: null
    }
} as IPricesContext);