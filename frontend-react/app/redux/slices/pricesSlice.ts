import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { Image_photography_types, IPricesState } from "@photographer-project/types";

const initialState: IPricesState = {
    selectedPhotographyType: null,
    sendOrderFormIsShow: false
}

export const pricesSlice = createSlice({
    name: 'prices',
    initialState,
    selectors: {
        selectedPhotographyType: state => state.selectedPhotographyType,
        sendOrderFormIsShow: state => state.sendOrderFormIsShow
    },
    reducers: {
        selectedPhotographyType: ( state, action: PayloadAction<{ newSelectedPhotographyType: Image_photography_types }> ) => {
            const { newSelectedPhotographyType } = action.payload;
            state.selectedPhotographyType = newSelectedPhotographyType;
        },
        sendOrderFormIsShowed: ( state, action: PayloadAction<{ newSendOrderFormIsShowValue: boolean }> ) => {
            const { newSendOrderFormIsShowValue } = action.payload;
            state.sendOrderFormIsShow = newSendOrderFormIsShowValue;
        }
    }
});

export default pricesSlice.reducer;