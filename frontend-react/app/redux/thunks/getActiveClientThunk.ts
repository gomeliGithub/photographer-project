import { createAppAsyncThunk } from "../store";
import { modalSlice } from "../slices/modalSlice";

import { environment } from "@/app/environment";

export const fetchActiveClientData = createAppAsyncThunk(
    'activeClient/fetchActiveClient',
    async (_, { dispatch, rejectWithValue }) => {
        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/auth/getActiveClient`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });
            
            return await res.json();
        } catch ( err ) {
            dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));

            if ( err instanceof Error ) return rejectWithValue(err.message);
        }
    }
);