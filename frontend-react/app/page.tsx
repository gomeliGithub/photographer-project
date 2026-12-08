import Link from 'next/link';
import Image from 'next/image'
import type { JSX } from 'react';

import CarouselComponent from './common/components/client/CarouselComponent';
import TriggerServerModal from './common/components/client/modal/TriggerServerModal';
import HomeClient from './common/components/client/HomeClient';

import type { 
    ICompressedImageWithoutRelationFields, IDiscount, IHomePageDataState, IImagePhotographyType, Image_display_types, 
    Image_photography_types 
} from "@photographer-project/types";

import { environment } from '@/app/environment';

export default async function Home (): Promise<JSX.Element> {
    const homePageDataState: IHomePageDataState = {
        compressedImages: null,
        discountsArr: null,
        imagePhotographyTypes: null,
        fetchError: false
    };

    function getImagePhotographyTranslations (imagePhotographyTypeName: string): string {
        const transaltion: string = 'Add Translation' + imagePhotographyTypeName; // Image_photography_types

        return transaltion;
    }

    async function getCompressedImagesData (imagesType: 'home' | Image_photography_types, imageDisplayType: Image_display_types, imagesExistsCount?: number): Promise<boolean> {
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
                const imagesData: ICompressedImageWithoutRelationFields[] = await res.json();
                homePageDataState.compressedImages = imagesData.length !== 0 ? imagesData : null
            }

            return false;
        } catch {
            return true;
        }
    }

    async function getDiscountsData (): Promise<boolean> {
        try {
            const res: Response = await fetch(`${ environment.apiInternalServerURL }/client/getDiscountsData`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });
            if ( res.status === 200 ) {
                const discountsData: IDiscount[] = await res.json();
                homePageDataState.discountsArr = discountsData.length !== 0 ? discountsData : null
            }

            return false;
        } catch {
            return true;
        }
    }

    async function getImagePhotographyTypesData (targetPage: 'home' | 'admin'): Promise<boolean> {
        try {
            const res: Response = await fetch(`${ environment.apiInternalServerURL }/client/getImagePhotographyTypesData/:${ targetPage }`, { 
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });
            if ( res.status === 200 ) {
                const imagePhotographyTypesData: IImagePhotographyType[][] = await res.json();
                homePageDataState.imagePhotographyTypes = imagePhotographyTypesData.length !== 0 ? imagePhotographyTypesData: null;
            }

            return false;
        } catch {
            return true;
        }
    }

    homePageDataState.fetchError = await getCompressedImagesData('home', 'horizontal');
    homePageDataState.fetchError = await getDiscountsData();
    homePageDataState.fetchError = await getImagePhotographyTypesData('home');

    return (
        <>
            <div>
                { 
                    homePageDataState.fetchError && 
                    <TriggerServerModal 
                        title='Add Translation' 
                        type='error'
                    /> 
                }
                {
                    homePageDataState.compressedImages
                    ?

                    <div className='vw-100 z-1 imagesCarouselContainer section'>
                        <CarouselComponent type='images' itemData={ homePageDataState.compressedImages }
                            interval={ 3000 }
                            controls={ homePageDataState.compressedImages.length !== 1 }
                            indicators={ homePageDataState.compressedImages.length !== 1 }
                        />
                    </div>

                    :

                    null
                }
                {
                    homePageDataState.discountsArr
                    ?

                    <div className='w-100 my-3 section'>
                        <CarouselComponent type='discount' itemData={ homePageDataState.discountsArr } 
                            interval={ 0 } 
                            controls={ homePageDataState.discountsArr.length !== 1 }
                            indicators={ homePageDataState.discountsArr.length !== 1 }
                        />
                    </div>

                    :

                    null
                }
                <div className='px-4 w-100 font-family-pacifico-regular' id="portfolio_header">
                    <h1 className='display-4 p-3 text-center user-select-none'>
                        Add Translation
                    </h1>
                </div>
                {
                    homePageDataState.imagePhotographyTypes && homePageDataState.imagePhotographyTypes.length !== 0
                    ?
                    
                    homePageDataState.imagePhotographyTypes.map(( imagePhotographyTypesDataArr, i ) =>
                        <div className={ `d-flex flex-row justify-content-center align-items-center px-5 pb-4 w-100 h-100 ${ i === 0 ? 'pt-4' : '' } imagePhotographyTypesGroup` }
                            key={ imagePhotographyTypesDataArr[i].name }
                            style={ { paddingBottom: '8rem !important', backgroundColor: '#f2f2f2' } }
                            image-photography-container-index-number={ i }
                        >
                            {
                                imagePhotographyTypesDataArr.map(( imagePhotographyTypeData, j ) =>
                                    <div className={ `rounded h-100 imagePhotographyContainer ${ imagePhotographyTypesDataArr.length !== 1 ? 'me-4 w-50' : 'w-100' }` }
                                        key={ imagePhotographyTypeData.compressedImageOriginalName }
                                        image-photography-container-index={ j }
                                    >
                                        <Link href={ `/gallery/${ imagePhotographyTypeData.name }` } 
                                            className={ `btn d-flex flex-column text-center font-family-sue-ellen-francisco-regular photograpyTypeLinkContainer leave ${ imagePhotographyTypesDataArr.length === 1 ? 'justify-content-end' : '' }`}
                                        >
                                            <img src={ `/images_thumbnail/home/imagePhotographyTypes/${ imagePhotographyTypeData.compressedImageName }` }
                                                className='h-80 rounded' alt=""
                                            />
                                            <span className='align-self-end mt-2 fs-5 text-body'>
                                                { getImagePhotographyTranslations(imagePhotographyTypeData.name) }
                                            </span>
                                            <small className='align-self-end text-body-secondary'>
                                                Add Translation <i className='bi bi-arrow-right'></i>
                                            </small>
                                        </Link>
                                        <Link href={ `/gallery/${ imagePhotographyTypeData.name }` } className='btn position-absolute top-50 start-50 w-50 linkButtonContainer leave' />
                                    </div>
                                )
                            }
                        </div>
                    )
                    
                    :

                    null
                }
            </div>
            <HomeClient />
        </>
    );
}