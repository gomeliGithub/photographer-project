import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { IModalProps, IModalState } from "@photographer-project/types";

const initialState: IModalState = {
    isOpen: false,
    props: null
}

export const modalSlice = createSlice({
    name: 'modal',
    initialState,
    selectors: {
        isOpen: state => state.isOpen,
        props: state => state.props
    },
    reducers: {
        open: ( state, action: PayloadAction<{ props: IModalProps }> ) => {
            const { props } = action.payload;
            state.props = props;
            state.isOpen = true;
        },
        close: state => {
            const { isOpen, props } = initialState;
            state.isOpen = isOpen;
            state.props = props;
        }
    }
});

export default modalSlice.reducer;