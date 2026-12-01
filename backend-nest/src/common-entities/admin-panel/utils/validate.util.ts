import { BadRequestException } from "@nestjs/common";
import { Client_order_status } from "@prisma/client";

export function validateNumberOption (value: string | number | undefined, errorMessage: string): number {
    if ( !value ) throw new BadRequestException(errorMessage);
    const parsedOption: number = parseInt(value.toString(), 10);
    if ( !Number.isInteger(parsedOption) || Number.isNaN(parsedOption) ) throw new BadRequestException(errorMessage);

    return parsedOption;
}

export function validateDateOption (value: string, errorMessage: string): Date {
    const unixDate: Date = new Date(0);
    const parsedOption: Date | undefined = unixDate.getTime() === new Date(value).getTime() ? undefined : new Date(value);
    if ( !parsedOption ) throw new BadRequestException(errorMessage);

    return parsedOption;
}

export function validateStatusOption (value: string, errorMessage: string): Client_order_status {
    const parsedOption: string = value.trim();
    if ( !( parsedOption in Client_order_status ) ) throw new BadRequestException(errorMessage);

    return parsedOption as Client_order_status;
}