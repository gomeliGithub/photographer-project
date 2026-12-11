import type { JSX } from "react/jsx-runtime";

import SearchImagesComponent from "@/app/admin-panel/components/client/SearchImagesComponent";
import ImagesControl from "@/app/admin-panel/images-control/components/client/ImagesControl";

import type { Image_display_types, Image_photography_types, TSortBy_Types } from "@photographer-project/types";

export default function AdminPanelImagesControl (): JSX.Element {
    const PHOTOGRAPHY_TYPE_RECORD: Record<Image_photography_types, true> = {
        individual: true,
        children: true,
        wedding: true,
        family: true
    };

    const DISPLAY_TYPES_RECORD: Record<Image_display_types, true> = {
        horizontal: true, 
        vertical: true
    }

    const SORTBY_TYPES_RECORD: Record<TSortBy_Types, true> = {
        originalName: true,
        originalSize: true,
        photographyType: true,
        displayType: true,
        uploadDate: true,
        displayedOnHomePage: true,
        displayedOnGalleryPage: true
    }

    return (
        <div>
            <SearchImagesComponent
                imagePhotographyTypes={ Object.keys(PHOTOGRAPHY_TYPE_RECORD) as Image_photography_types[] }
                imageDisplayTypes={ Object.keys(DISPLAY_TYPES_RECORD) as Image_display_types[] }
                sortBy_TypesArr = { Object.keys(SORTBY_TYPES_RECORD) as TSortBy_Types[] }
            />
            <ImagesControl />
        </div>
    );
}