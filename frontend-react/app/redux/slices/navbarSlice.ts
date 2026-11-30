import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { INavbarState } from "@photographer-project/types";

const initialState: INavbarState = {
    isCollapsed: true,
    animationState: 'static',
    prevAnimationState: null,
}

export const navbarSlice = createSlice({
    name: 'navbar',
    initialState,
    reducers: {
        isCollapsed: ( state, action: PayloadAction<boolean> ) => {
            state.isCollapsed = action.payload;
        },
        animationState: ( state, action: PayloadAction<string> ) => {
            state.animationState = action.payload
        },
        prevAnimationState: ( state, action: PayloadAction<string | null> ) => {
            state.prevAnimationState = action.payload;
        }
    }
});

// export const { setStateByValue } = navbarSlice.actions;

export default navbarSlice.reducer;