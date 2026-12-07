'use client';

import Image from 'next/image'
import type { JSX } from "react/jsx-runtime";
import { Carousel } from "react-bootstrap"

import type { ICarouselProps, ICompressedImageWithoutRelationFields, IDiscount } from "@photographer-project/types";

export default function CarouselComponent ({
    type, 
    itemData,
    interval, 
    controls, 
    indicators
}: ICarouselProps): JSX.Element {
    return (
        <Carousel className={ `w-100 ${ type === 'images' ? 'h-100 imagesCarousel' : '' }` } id={ type === 'discount' ? 'discountsCarousel' : '' }
            interval={ interval }
            controls={ controls }
            indicators={ indicators }
        >
            {
                type === 'images'
                ?

                    ( itemData as ICompressedImageWithoutRelationFields[] ).map(imageData =>
                        (
                            <Carousel.Item key={ imageData.name }>
                                <img src={ `/images_thumbnail/home/${ imageData.name }` } className='h-100 w-100 object-fit-cover align-baseline' alt="" />
                            </Carousel.Item>
                        )
                    )

                :

                type === 'discount'
                ?

                    ( itemData as IDiscount[] ).map(discountData =>
                        <Carousel.Item key={ discountData.id }>
                            <div className='h-100 w-100 text-center text-light'>
                                <p className='row justify-content-center align-items-center h-100 h1'>
                                    { discountData.content }
                                </p>
                            </div>
                        </Carousel.Item>
                    )
                
                :

                null
            }

        </Carousel>
    )
}