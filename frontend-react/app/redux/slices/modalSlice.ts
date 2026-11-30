import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { IModalProps, IModalState } from "@photographer-project/types";

const initialState: IModalState = {
    isOpen: false,
    props: null
}

export const modalSlice = createSlice({
    name: 'modal',
    initialState,
    reducers: {
        isOpen: ( state, action: PayloadAction<boolean> ) => {
            state.isOpen = action.payload;
        },
        props: ( state, action:PayloadAction<IModalProps | null> ) => {
            state.props = action.payload;
        },
        clearModalData: state => {
            state.isOpen = false;
            state.props = null;
        }
    }
});

// export const { setStateByValue, clearModalData } = modalSlice.actions;

export default modalSlice.reducer;