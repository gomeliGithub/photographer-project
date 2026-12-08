import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { ISignFormState, TClientAuthData, TValidationStatus } from "@photographer-project/types";

const initialState: ISignFormState = {
    clientAuthData: {
        clientLogin: null,
        clientPassword: null,
        clientFullName: null,
        clientEmail: null
    },
    validationStatus: {
        login: false,
        password: false,
        fullName: false,
        email: false
    }
}

export const signFormSlice = createSlice({
    name: 'signForm',
    initialState,
    selectors: {
        clientAuthData: state => state.clientAuthData,
        validationStatus: state => state.validationStatus
    },
    reducers: {
        clientAuthData: ( state, action: PayloadAction<{ prop: keyof TClientAuthData, newPropValue: string | null }> ) => {
            const { prop, newPropValue } = action.payload;
            state.clientAuthData[prop] = newPropValue;
        },
        validationStatus: ( state, action: PayloadAction<{ prop: keyof TValidationStatus, newPropValue: boolean }> ) => {
            const { prop, newPropValue } = action.payload;
            state.validationStatus[prop] = newPropValue;;
        }
    }
});

export default signFormSlice.reducer;