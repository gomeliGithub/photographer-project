import type { Client_order_status, Image_display_type, Image_photography_type, Prisma } from "@prisma/client";
import type { DefaultArgs } from "@prisma/client/runtime/library";

import type { ChangeEventHandler, Key, MouseEventHandler, ReactNode } from "react";
import type { Variant } from "react-bootstrap/esm/types";

import { IJWTPayload } from "./auth";

export interface IClientGetOptions {
    selectFields?: Prisma.MemberSelect<DefaultArgs>;
    selectCompressedImagesFields?: Prisma.CompressedImageSelect<DefaultArgs>;
    orders?: {
        include: boolean,
        includeCount?: boolean,
        whereStatus?: Client_order_status
    }
    compressedImages?: IClientGetCompressedImagesOptions;
    skip?: number;
    take?: number;
}

export interface IClientGetCompressedImagesOptions {
    include: boolean,
    selectFields?: Prisma.CompressedImageSelect<DefaultArgs>;
    whereNameArr?: string[],
    wherePhotographyTypes?: Image_photography_type[],
    whereDisplayTypes?: Image_display_type[],
    displayedOnHomePage?: boolean,
    skip?: number;
    take?: number;
    dateFrom?: Date;
    dateUntil?: Date;
    orderBy?: Prisma.CompressedImageOrderByWithRelationInput;
}

export interface IDownloadOriginalImageOptions {
    imagePath?: string;
    compressedImageName?: string;
}

export interface ICompressedImageGetOptions {
    adminData?: IJWTPayload;
    find?: {
        imageTitles?: string[];
        selectFields?: Prisma.CompressedImageSelect<DefaultArgs>;
        photographyTypes?: Image_photography_type[];
        displayTypes?: Image_display_type[];
        displayedOnHomePage?: boolean;
    },
    imagesLimit?: number;
    imagesExistsCount?: number;
    dateFrom?: Date;
    dateUntil?: Date;
    sortBy?: SortBy_Types;
}

export interface IModalCreateOptions {
    title: string;
    type: string;
    body?: string;

    closeButton?: boolean;
    closeButtonCaption?: string;

    confirmButton?: boolean;
    confirmButtonCaption?: string;

    closeButtonListener?: Function;
    confirmButtonListener?: Function;
}

export interface IGetClientOrdersOptions {
    memberLogin?: string;
    fromDate?: Date;
    untilDate?: Date;
    status?: Client_order_status;
    ordersLimit?: number;
    existsCount?: number;
}

export interface IGetFullCompressedImagesDataOptions {
    imagesLimit?: number;
    imagesExistsCount?: number;
    dateFrom?: Date;
    dateUntil?: Date;
    photographyTypes?: string[];
    displayTypes?: string[];
    sortBy?: TSortBy_Types;
}

export interface IGetFullCompressedImagesListRequestOptions {
    imagesExistsCount?: string,
    imagesLimit?: string,
    dateFrom?: string,
    dateUntil?: string,
    sortBy?: string,
    photographyTypes?: string,
    displayTypes?: string
}

export interface IParsedGetFullCIListReqOptions extends Omit<IGetFullCompressedImagesDataOptions, 'photographyTypes' | 'displayTypes'> {
    photographyTypes?: string | string[];
    displayTypes?: string | string[];
}

export interface IGetClientOrdersRequestOptions {
    memberLogin?: string,
    fromDate?: string,
    untilDate?: string,
    status?: string,
    ordersLimit?: string,
    existsCount?: string
}

export interface IParsedGetClientOrdersReqOptions extends Pick<IGetClientOrdersOptions, 'status' | 'ordersLimit' | 'existsCount'> { }

export enum SortBy_Types {
    originalName = 'originalName',
    originalSize = 'originalSize',
    photographyType = 'photographyType',
    displayType = 'displayType',
    uploadDate = 'uploadDate',
    displayedOnHomePage = 'displayedOnHomePage',
    displayedOnGalleryPage = 'displayedOnGalleryPage'
}

export type TSortBy_Types = 'originalName' | 'originalSize' | 'photographyType' | 'displayType' | 'uploadDate' | 'displayedOnHomePage' | 'displayedOnGalleryPage';

export interface IRenderChangeImageDataFormListGroupItemOptions {
    originalName: string;
    colorVariant: Variant;
    iconElement: ReactNode;
    tooltipText: string;
    elementArrKey?: Key | null;
    imageIndexNumber?: number;
    targetPage?: string;
    hiddenValue?: boolean;
    buttonTypeIsSubmit?: boolean;
    buttonDisableValue?: boolean; 
    buttonOnClickHandler?: MouseEventHandler<HTMLButtonElement>;
}

export interface IRenderChangeImageFormGroupRowOptions {
    groups: {
        controlName: string;
        labelColClass: string;
        labelText: string;
        divColClass: string;
        inputValue?: string; 
        inputClasses?: string;
    }[],
    controlType: 'input' | 'select' | 'textarea';
    imageIndex: number;
    controlChangeHandler?: ChangeEventHandler<HTMLSelectElement, HTMLSelectElement> | ChangeEventHandler<HTMLInputElement, HTMLInputElement>;
}