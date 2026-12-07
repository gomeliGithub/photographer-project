import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { INavbarState } from "@photographer-project/types";

const initialState: INavbarState = {
    isCollapsed: true,
    animationState: 'static',
    prevAnimationState: null
}

export const navbarSlice = createSlice({
    name: 'navbar',
    initialState,
    selectors: {
        isCollapsed: state => state.isCollapsed,
        animationState: state => state.animationState
    },
    reducers: {
        toggleCollapsedButton: ( state, action: PayloadAction<{ startAnimation: boolean}> ) => {
            const { startAnimation } = action.payload;
            if ( startAnimation ) state.isCollapsed = !state.isCollapsed;

            state.prevAnimationState ??= state.animationState;
            if ( state.prevAnimationState === 'static' ) {
                state.animationState = 'static';
                state.prevAnimationState = null;
            } else if ( !state.isCollapsed ) {
                state.prevAnimationState = 'scrolled';
            }
        },
        animationState: ( state, action: PayloadAction<{ newState: 'static' | 'scrolled' }> ) => {
            const { newState } = action.payload;
            state.animationState = newState;
        },
        prevAnimationState: ( state, action: PayloadAction<{ newPrevState: 'static' | 'scrolled' | null }> ) => {
            const { newPrevState } = action.payload;
            state.prevAnimationState = newPrevState;
        }
    }
});

export default navbarSlice.reducer;