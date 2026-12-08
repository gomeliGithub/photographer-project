import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { fetchActiveClientData } from "../thunks/fetchActiveClientThunk";

import type { IActiveClientState, IClientBrowser } from "@photographer-project/types";

const initialState: IActiveClientState = {
    data: null,
    loading: true
}

export const activeClientSlice = createSlice({
    name: 'activeClient',
    initialState,
    selectors: {
        data: ( state ) => state.data,
        type: ( state ) => state.data?.type,
        isLoading: ( state ) => state.loading
    },
    reducers: {
        data: ( state, action: PayloadAction<IClientBrowser | null> ) => {
            state.data = action.payload;
        },
        loading: ( state, action: PayloadAction<{ newLoadingValue: boolean }> ) => {
            const { newLoadingValue } = action.payload;
            state.loading = newLoadingValue;
        },
        clearData: state => {
            const { data, loading } = initialState;
            state.data = data;
            state.loading = loading;
        }
    },
    extraReducers: ( builder ) => {
        builder
            .addCase(fetchActiveClientData.fulfilled, (state, action: PayloadAction<IClientBrowser>) => {
                state.data = Object.values(action.payload).every(prop => prop === null) ? null : action.payload;
                state.loading = false;
            })
            .addCase(fetchActiveClientData.pending, state => {
                state.loading = true;
            })
            .addCase(fetchActiveClientData.rejected, state => {
                state.loading = false;
            })
    }
});

export default activeClientSlice.reducer;