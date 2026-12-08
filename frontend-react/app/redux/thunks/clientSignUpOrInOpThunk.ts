import { createAppAsyncThunk } from "@/app/redux/store";
import { modalSlice } from "@/app/redux/slices/modalSlice";

import { environment } from "@/app/environment";

export const clientSignUpOrInOp = createAppAsyncThunk<void, 'up' | 'in'>(
    'signForm/clientSignUpOrInOp',
    async (signOperation: 'up' | 'in', { dispatch, getState, extra }) => {
        const signFormSlice = getState().signForm;
        const { router } = extra;

        const currentClientAuthData = signFormSlice.clientAuthData;
        const openErrorModal = () => dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));

        let bodyData: string | null = null;

        try {
            if ( signOperation === 'up' ) {
                bodyData = JSON.stringify({
                    auth: { clientData: currentClientAuthData }
                });

                const res: Response = await fetch(`${ environment.apiServerURL }/auth/up`, {
                    method: 'POST',
                    body: bodyData
                });

                if ( res.status === 200 ) {
                    await router.replace('/auth/in');
                } else {
                    openErrorModal();
                }
            } else {
                const { clientLogin, clientPassword } = currentClientAuthData;
                bodyData = JSON.stringify({
                    sign: {
                        login: clientLogin,
                        password: clientPassword
                    }
                });

                const res: Response = await fetch(`${ environment.apiServerURL }/auth/in`, {
                    method: 'PUT',
                    body: bodyData,
                    headers: { 'Accept': 'text/plain' }
                });

                if ( res.status === 200 ) {
                    const access_token: string = await res.text();
                    localStorage.setItem('access_token', access_token);

                    await router.replace('/');
                } else {
                    openErrorModal();
                }
            }
        } catch {
            openErrorModal();
        }
    }
);