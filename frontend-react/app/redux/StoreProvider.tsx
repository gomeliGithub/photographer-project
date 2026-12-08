'use client';

import { useRouter } from "next/router";
import { useState } from "react";
import type { JSX } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/app/redux/store";
import type { AppStore } from "@/app/redux/store";
export default function StoreProvider({ children }: { children: React.ReactNode }): JSX.Element {
    const router = useRouter();
    const [ store ] = useState<AppStore>(makeStore({ router }));

    return (
        <Provider store={ store }>
            { children }
        </Provider>
    );
}