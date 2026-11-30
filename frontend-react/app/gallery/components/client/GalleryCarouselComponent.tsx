'use client';

import Image from 'next/image'
import { JSX } from 'react/jsx-runtime';
import { useContext, type SyntheticEvent } from 'react';
import { Button, ButtonGroup } from 'react-bootstrap';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules'

import { BodyContext } from "@/app/contexts/BodyContext";

import { IBodyContext, IGalleryCarouselProps } from '@photographer-project/types';

import { environment } from '@/app/environment';

import 'swiper/css';

import styles from './gallery.module.css'

export default function GalleryCarouselComponent ({ imageData, photographyType }: IGalleryCarouselProps): JSX.Element {
    const bodyContext: IBodyContext = useContext(BodyContext);

    function linkContainerAnimationListener (e: SyntheticEvent): void {
        const imageLinkContainer: HTMLDivElement = e.currentTarget.querySelector('.downloadOriginalImageLinkContainer')!;

        if ( imageLinkContainer.classList.contains('leave') ) imageLinkContainer.classList.replace('leave', 'enter');
        else imageLinkContainer.classList.replace('enter', 'leave');
    }

    function getDownloadingOriginalImageName (response: Response): string {
        const contentDisposition: string = response.headers.get('content-disposition') as string;
        const imageName: string = contentDisposition.split(';')[1].split('filename')[1].split('=')[1].trim();

        return decodeURIComponent(imageName);
    }

    async function downloadOriginalImage (compressedImageName: string): Promise<void> {
        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/client/downloadOriginalImage/:${ compressedImageName }`, {
                method: 'GET',
                headers: { 'Accept': 'application/octet-stream' }
            });

            if ( res.status === 200 ) {
                const imageName: string = getDownloadingOriginalImageName(res);

                const blob: Blob = await res.blob();
                const downloadURL: string = URL.createObjectURL(blob);
                
                const downloadLink: HTMLAnchorElement = document.createElement('a');

                downloadLink.href = downloadURL;
                downloadLink.download = imageName;
                downloadLink.click();

                downloadLink.remove();
                URL.revokeObjectURL(downloadURL);
            }
        } catch {
            bodyContext.modal.setData(prevState => ({
                ...prevState,
                isOpen: true,
                props: {
                    title: 'Add Translation',
                    type: 'error'
                }
            }));
        }
    }

    return ( 
        <>
            <Swiper id="galleryImagesSwiperCarousel"
                modules={ [Navigation, Autoplay] }
                loop={ true }
                centeredSlides={ true }
                spaceBetween={ 10 }
                allowTouchMove={ false }
                autoplay={{
                    delay: 4000,
                    disableOnInteraction: false,
                }}
                lazyPreloadPrevNext={ 8 }
                navigation={{
                    nextEl: '.swiper-button-custom-next',
                    prevEl: '.swiper-button-custom-prev'
                }}
                breakpoints={ {
                    0: {
                        slidesPerView: 2
                    },
                    400: {
                        slidesPerView: 2
                    },
                    740: {
                        slidesPerView: 2
                    },
                    1240: {
                        slidesPerView: 4
                    },
                } }
                onSlideChange={ () => console.log('slide change') }
                onSwiper={ swiper => console.log(swiper) }
            >
                {
                    imageData.map(data =>
                        <SwiperSlide key={ data.name }>
                            <div className='position-relative'
                                onMouseEnter={ linkContainerAnimationListener }
                                onMouseLeave={ linkContainerAnimationListener  }
                            >
                                <Image src={ `/assets/images_thumbnail/gallery/${ photographyType }/${ data.name }` } alt=''
                                    className={ `img-fluid rounded 
                                        ${ data.description === 'empty_image' ? 'opacity-0' : '' } 
                                        ${ imageData.length === 1 ? styles['carousel-img'] : '' }` 
                                    }
                                    loading='lazy'
                                    fill
                                />
                                {
                                    bodyContext.activeClientData.data!.type === 'admin' || bodyContext.activeClientData.data!.type === 'member'
                                    ?

                                        <div className={ `position-absolute top-100 start-50 d-flex flex-row justify-content-center z-1
                                            ${ styles.downloadOriginalImageLinkContainer }
                                        ` }>
                                            <ButtonGroup className='justify-content-center flex-nowrap w-70'>
                                                <Button variant='success' size='sm' type='button' onClick={ () => downloadOriginalImage(data.name) }>
                                                    <i className='bi bi-download'></i>
                                                </Button>
                                                <span className='input-group-text text-wrap text-bg-light fw-medium p-0 px-1 border-0 user-select-none'>
                                                    Add Translation
                                                </span>
                                            </ButtonGroup>
                                        </div>

                                    :

                                    null
                                }
                            </div>
                        </SwiperSlide>
                    )
                }
            </Swiper>
            <button className="swiper-button-custom-prev absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white border p-2 rounded-full cursor-pointer">
                <i className="bi bi-caret-left"></i>
            </button>
            <button className="swiper-button-custom-next absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white border p-2 rounded-full cursor-pointer">
                <i className="bi bi-caret-right"></i>
            </button>
        </>
    );
}