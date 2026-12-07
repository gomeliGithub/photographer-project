import Link from 'next/link';
import { headers } from 'next/headers';
import type { ReadonlyHeaders } from 'next/dist/server/web/spec-extension/adapters/headers';
import type { JSX } from "react/jsx-runtime";

import TooltipComponent from '@/app/components/client/TooltipComponent';
import FormProccesing from '@/app/auth/components/client/FormProccesing';

export default async function Auth (): Promise<JSX.Element> {
    const headersList: ReadonlyHeaders = await headers();
    const signOperation: 'in' | 'up' | null = headersList.get('x-auth-sign-operation') as 'in' | 'up' | null;

    function renderTooltipComponent (): JSX.Element {
        return (
            <TooltipComponent 
                text={ 'Add Translation' }
                placement={ 'auto' }
                bodyElement={
                    <span className='input-group-text fs-3'>
                        <i className='bi bi-info-circle'></i>
                    </span>
                }
            />
        );
    }

    return (
        <>
            <form className='mt-5 p-3 w-50' id="signForm">
                <div className='form-group input-group mb-3'>
                    <div className='form-floating'>
                        <input type="text" className='form-control' id="inputLogin" placeholder="login" />
                        <label className='form-label text-wrap'>
                            { signOperation === 'up' ? 'Add Translation' : 'Add Translation' }
                        </label>
                        <div className='alert alert-danger errorMessageBlock visually-hidden' id="loginErrorMessageBlock">
                            Add Translation
                        </div>
                    </div>
                    { signOperation === 'up' ? renderTooltipComponent() : null }
                </div>
                <div className='form-group input-group mb-3'>
                    <div className='form-floating'>
                        <input className='form-control' type='password' id="inputPassword" placeholder="password" />
                        <label className='form-label text-wrap'>
                            { signOperation === 'up' ? 'Add Translation' : 'Add Translation' }
                        </label>
                        <div className='alert alert-danger errorMessageBlock' id="passwordErrorMessageBlock">
                            Add Translation
                        </div>
                    </div>
                    <div className={ `form-check form-switch align-self-center text-center ms-2 ${ signOperation === 'up' ? 'me-1' : '' }` }>
                        <input className='form-check-input' type="checkbox" role="switch" id="passwordVisibleSwitchCheck" />
                        <label className='form-check-label'>
                            Add Translation
                        </label>
                    </div>
                    { signOperation === 'up' ? renderTooltipComponent() : null }
                </div>
                {
                    signOperation === 'up'
                    ?

                        <>
                            <div className='form-group input-group mb-3'>
                                <div className='form-floating'>
                                    <input type="text" className='form-control' id="inputFullName" placeholder="fullName" />
                                    <label className='form-label text-wrap'>
                                        Add Translation
                                    </label>
                                    <div className='alert alert-danger errorMessageBlock visually-hidden' id="fullNameErrorMessageBlock">
                                        Add Translation
                                    </div>
                                </div>
                                { renderTooltipComponent() }
                            </div>
                            <div className='form-group input-group mb-3'>
                                <div className='form-floating'>
                                    <input type="email" className='form-control' id="inputEmail" placeholder="email" />
                                    <label className='form-label text-wrap'>
                                        Email
                                    </label>
                                    <div className='alert alert-danger errorMessageBlock visually-hidden' id="emailErrorMessageBlock">
                                        Add Translation
                                    </div>
                                </div>
                                { renderTooltipComponent() }
                            </div>
                        </>

                    :

                    null
                }
                <div className='form-group d-flex flex-column flex-wrap justify-content-center align-content-center'>
                    <button className='btn btn-primary disabled' id='signFormSubmitButton'>
                        Add Translation
                    </button>
                    <div className='mt-2 text-center'>
                        {
                            signOperation === 'up'
                            ?

                                <span className='fw-bold'>
                                    Add Translation
                                    <Link href={ '/sign/in' } className='link-offset-3 link-offset-3-hover link-underline link-underline-opacity-0 link-underline-opacity-100-hover'>
                                        Add Translation
                                    </Link>
                                </span>

                            :

                            <span className='fw-bold'>
                                Add Translation
                                <Link href={ '/sign/up' } className='link-offset-3 link-offset-3-hover link-underline link-underline-opacity-0 link-underline-opacity-100-hover'>
                                    Add Translation
                                </Link>
                            </span>
                        }
                    </div>
                </div>
            </form>
            <FormProccesing signOperation={ signOperation ?? 'in' } />
        </>
    );
}