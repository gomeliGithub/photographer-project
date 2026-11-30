// import type { Action, ThunkAction } from '@reduxjs/toolkit'
import { useDispatch, useSelector, useStore } from 'react-redux';
import { configureStore, createSelector } from '@reduxjs/toolkit'

import navbarReducer from "@/app/redux/slices/navbarSlice";
import activeClientSlice from '@/app/redux/slices/activeClientSlice';
import modalSlice from '@/app/redux/slices/modalSlice';

export const store = configureStore({
    reducer: { 
        navbar: navbarReducer,
        activeClient: activeClientSlice,
        modal: modalSlice
    }
});

/* export const makeStore = () => {
    return store;
}; */

// export type AppStore = ReturnType<typeof store.getState>;
// export type RootState = ReturnType<AppStore['getState']>;
// export type AppDispatch = AppStore['dispatch'];
export type AppState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppSelector = useSelector.withTypes<AppState>();
export const useAppDispath = useDispatch.withTypes<AppDispatch>();
export const useAppStore = useStore.withTypes<typeof store>();
export const createAppSelector = createSelector.withTypes<AppState>();