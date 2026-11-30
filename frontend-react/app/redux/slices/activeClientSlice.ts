import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";

import { IActiveClientState, IClientBrowser } from "@photographer-project/types";

import { environment } from "@/app/environment";

const initialState: IActiveClientState = {
    data: null,
    loading: true
}

export const fetchActiveClientData = createAsyncThunk(
    "activeClient/fetchData",
    async () => {
        const response: Response = await fetch(`${ environment.apiServerURL }/sign/getActiveClient`);
        return ( await response.json() );
    }
);

export const activeClientSlice = createSlice({
    name: 'activeClient',
    initialState,
    reducers: {
        clearClientData: state => {
            state.data = null;
            state.loading = true;
        }
    },
    extraReducers: ( builder ) => {
        builder
            .addCase(fetchActiveClientData.fulfilled, (state, action: PayloadAction<IClientBrowser, string, {
                arg: void;
                requestId: string;
                requestStatus: "fulfilled";
            }>) => {
                state.data = action.payload;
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