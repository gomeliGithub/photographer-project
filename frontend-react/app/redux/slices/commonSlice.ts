import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { ICommonState } from "@photographer-project/types";

const initialState: ICommonState = {
    isHomePage: false,
    isDesktopDevice: false
}

export const commonSlice = createSlice({
    name: 'common',
    initialState,
    selectors: {
        homePage: state => state.isHomePage,
        desktopDevice: state => state.isDesktopDevice
    },
    reducers: {
        homePage: ( state, action: PayloadAction<{ newHomePageValue: boolean }> ) => {
            const { newHomePageValue } = action.payload;
            state.isHomePage = newHomePageValue;
        },
        desktopDevice: ( state, action: PayloadAction<{ newDesktopDeviceValue: boolean }> ) => {
            const { newDesktopDeviceValue } = action.payload;
            state.isDesktopDevice = newDesktopDeviceValue;
        }
    }
});

export default commonSlice.reducer;