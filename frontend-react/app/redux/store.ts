import type { NextRouter } from 'next/router';
import { useDispatch, useSelector, useStore } from 'react-redux';
import { configureStore, createAsyncThunk, createSelector } from '@reduxjs/toolkit'

import commonSlice from '@/app/redux/slices/commonSlice';
import navbarSlice from "@/app/redux/slices/navbarSlice";
import activeClientSlice from '@/app/redux/slices/activeClientSlice';
import modalSlice from '@/app/redux/slices/modalSlice';
import pricesSlice from './slices/pricesSlice';
import signFormSlice from './slices/signFormSlice';
import adminPanelSlice from './slices/adminPanelSlice';

export interface ThunkExtraArgs {
    router: NextRouter;
}

export const makeStore = ( extraArgument: ThunkExtraArgs ) => {
    return configureStore({
        reducer: {
            common: commonSlice,
            navbar: navbarSlice,
            activeClient: activeClientSlice,
            modal: modalSlice,
            prices: pricesSlice,
            signForm: signFormSlice,
            adminPanel: adminPanelSlice
        },
        middleware: ( getDefaultMiddleware ) => getDefaultMiddleware({
            thunk: {
                extraArgument
            }
        })
    });
}

/*
export const store = configureStore({
    reducer: {
        common: commonSlice,
        navbar: navbarSlice,
        activeClient: activeClientSlice,
        modal: modalSlice,
        prices: pricesSlice
    }
});
*/

// export type AppState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

// export const useAppSelector = useSelector.withTypes<AppState>();
// export const useAppDispath = useDispatch.withTypes<AppDispatch>();
// export const useAppStore = useStore.withTypes<typeof store>();
// export const createAppSelector = createSelector.withTypes<AppState>();

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch'];

export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppStore = useStore.withTypes<AppStore>();
export const createAppSelector = createSelector.withTypes<RootState>();
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
    state: RootState;
    dispatch: AppDispatch;
    extra: ThunkExtraArgs;
}>();