'use client';

import { useFormListener } from "@/app/auth/hooks/useFormListener";
import { useFormControlListeners } from "@/app/auth/hooks/useFormControlListeners";

import type { IFormProccesingProps } from "@photographer-project/types";

export default function FormProccesing (props: IFormProccesingProps): null {
    useFormListener(props.signOperation);
    useFormControlListeners();

    return null;
}