'use client';

import { type Context, createContext } from "react";

import { IBodyContext } from "@photographer-project/types";

export const BodyContext: Context<IBodyContext> = createContext({
    navbarState: null,
    setNavbarState: null
} as IBodyContext);