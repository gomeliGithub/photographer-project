import { createAppAsyncThunk } from "@/app/redux/store";
import { modalSlice } from "@/app/redux/slices/modalSlice";

import type { IClientBrowser } from "@photographer-project/types";

import { environment } from "@/app/environment";

export const fetchActiveClientData = createAppAsyncThunk<IClientBrowser, void>(
    'activeClient/fetchActiveClient',
    async (_, { dispatch }) => {
        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/auth/getActiveClient`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });
            
            return await res.json();
        } catch {
            dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
        }
    }
);