import { headers } from 'next/headers';
import { type ReadonlyHeaders } from 'next/dist/server/web/spec-extension/adapters/headers';

import GalleryCarouselComponent from "./components/client/GalleryCarouselComponent";
import TriggerServerModal from "../components/client/modal/TriggerServerModal";

import { ICompressedImageWithoutRelationFields, IGalleryCompressedImagesData, IGalleryPageDataState, Image_display_types, Image_photography_types } from "@photographer-project/types";

import { environment } from "@/app/environment";

export default async function GalleryLayout({ children }: LayoutProps<"/">) {
    const headersList: ReadonlyHeaders = await headers();
    const photographyType: Image_photography_types = headersList.get('x-gallery-photography-type') as Image_photography_types;

    const galleryPageDataState: IGalleryPageDataState = {
        compressedImages: {
            individual: null,
            children: null,
            wedding: null,
            family: null
        },
        photographyType,
        photographyTypeDescription: '',
        currentImagesCount: 0,
        additionalImagesExists: false,
        fetchError: false
    };

    async function getCompressedImagesData (
        imagesType: Image_photography_types,
        imageDisplayType: Image_display_types, 
        imagesExistsCount?: number
    ): Promise<boolean> {
        try {
            const queryParams: URLSearchParams = new URLSearchParams({
                imageDisplayType: imageDisplayType,
                ...( imagesExistsCount !== undefined && { imagesExistsCount: imagesExistsCount.toString() })
            });
            const res: Response = await fetch(`${ environment.apiInternalServerURL }/client/getCompressedImagesData/:${ imagesType }?${ queryParams }`, { 
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });

            if ( res.status === 200 ) {
                const data: IGalleryCompressedImagesData = await res.json();

                if ( data.compressedImagesDataList.length !== 0 ) {
                    if ( !galleryPageDataState.additionalImagesExists ) {
                        galleryPageDataState.compressedImages = {
                            [imagesType]: data.compressedImagesDataList
                        }
                    } else {
                        const newImages: ICompressedImageWithoutRelationFields[] = [ ...data.compressedImagesDataList ];

                        galleryPageDataState.compressedImages = {
                            [imagesType]: galleryPageDataState.compressedImages![imagesType]!.concat(newImages)
                        }
                    }
                }

                galleryPageDataState.photographyTypeDescription = data.photographyTypeDescription ? data.photographyTypeDescription : null;
                galleryPageDataState.additionalImagesExists = data.additionalImagesExists;
            }

            return false;
        } catch {
            return true;
        }
    }

    galleryPageDataState.fetchError = await getCompressedImagesData('individual', 'vertical', 0);
    galleryPageDataState.fetchError = await getCompressedImagesData('children', 'vertical', 0);
    galleryPageDataState.fetchError = await getCompressedImagesData('wedding', 'vertical', 0);
    galleryPageDataState.fetchError = await getCompressedImagesData('family', 'vertical', 0);

    return (
        <div>
            { children }















            
            { 
                galleryPageDataState.fetchError && 
                <TriggerServerModal 
                    title='Add Translation' 
                    type='error'
                />
            }
            <div className='mt-5 p-3 font-family-dancing-script-bold'>
                <h1 className='display-4 user-select-none'>
                    Add Translation
                </h1>
            </div>
            {
                galleryPageDataState.compressedImages![galleryPageDataState.photographyType!] && 
                galleryPageDataState.compressedImages![galleryPageDataState.photographyType!]!.length !== 0
                ?
                
                <div className='col-12 py-3 shadow-lg'>
                    <GalleryCarouselComponent
                        imageData={ galleryPageDataState.compressedImages![galleryPageDataState.photographyType!]! } 
                        photographyType={ galleryPageDataState.photographyType! }
                    />
                </div>
                
                :

                <div className='text-center text-info fs-4 p-4'>
                    <span>
                        Add Translation
                    </span>
                </div>
            }
            {
                galleryPageDataState.photographyTypeDescription
                ?

                    <div className='p-5' id='galleryDescriptionContainer'>
                        <div className='text-center p-3 rounded shadow'>
                            <p className='fs-3 font-family-roboto-mono-light' id='galleryDescriptionTitleHeader'>
                                { galleryPageDataState.photographyTypeDescription }
                            </p>
                        </div>
                    </div>

                :

                null
            }
        </div>
    );
}