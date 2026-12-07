import Image from 'next/image'
import type { JSX } from "react/jsx-runtime";

import styles from './page.module.css';

export default function About (): JSX.Element {
    return (
        <div className='h-100 w-100 position-relative'>
            <div className='text-center h1'>
                <span>
                    Add Translation
                </span>
            </div>
            <div className='container mt-5'>
                <div className='clearfix fs-4 font-family-roboto-mono-light'>
                    <img src="/images_thumbnail/static/1697474336253508_thumb.webp" className={ `img-fluid rounded float-start me-5 ${ styles.aboutImage }` } alt="" />
                    
                    <p>
                        Add Translation
                        Add Translation
                        Add Translation
                    </p>
                    <p>
                        Add Translation
                    </p>
                </div>
            </div>
        </div>
    )
}