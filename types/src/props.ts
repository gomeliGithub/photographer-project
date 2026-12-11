import type { ReactNode, JSXElementConstructor, ReactElement, SyntheticEvent } from "react";
import type { Placement } from "react-bootstrap/esm/types";
import type { OverlayTriggerRenderProps } from "react-bootstrap/esm/OverlayTrigger";

import type { Image_display_types, Image_photography_types } from "./global";
import type { ICompressedImageWithoutRelationFields, IDiscount } from "./models";
import type { TSortBy_Types } from "./options";

export interface ICarouselProps {
    type: 'images' | 'discount' | string, 
    itemData: ICompressedImageWithoutRelationFields[] | IDiscount[],
    interval?: number | null, 
    controls?: boolean, 
    indicators?: boolean
}

export interface IGalleryCarouselProps {
    imageData: ICompressedImageWithoutRelationFields[];
    photographyType: Image_photography_types;
}

export interface IModalProps {
    title: string;
    type: 'success' | 'warning' | 'error';
    body?: string;
    closeButton?: {
        caption: string;
        listener?: ( e?: SyntheticEvent ) => void,
        externalListener?: () => void
    };
    confirmButton?: {
        caption: string;
        listener?: ( e?: SyntheticEvent ) => void
    };
}

export interface IGlobalErrorBoundaryProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export interface ITooltipProps {
    text: string;
    placement: Placement;
    bodyElement: ReactElement<unknown, string | JSXElementConstructor<any>> | ((props: OverlayTriggerRenderProps) => ReactNode);
}

export interface IFormProccesingProps {
    signOperation: 'up' | 'in';
}

export interface IPasswordFieldContainerProps extends IFormProccesingProps { }

export interface ISearchImagesComponentProps {
    imagePhotographyTypes: Image_photography_types[];
    imageDisplayTypes: Image_display_types[];
    sortBy_TypesArr: TSortBy_Types[];
}