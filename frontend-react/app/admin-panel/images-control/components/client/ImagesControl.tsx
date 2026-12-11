'use client';

import { useRef, useState } from "react";
import type { ChangeEventHandler, CSSProperties, JSX, JSXElementConstructor, ReactElement, ReactNode, RefObject } from "react";
import { Accordion, Alert, Button, Col, Form, Image, ListGroup, ProgressBar, Row, Spinner, Table } from "react-bootstrap";
import type { OverlayTriggerRenderProps } from "react-bootstrap/esm/OverlayTrigger";

import TooltipComponent from "@/app/common/components/client/TooltipComponent";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { 
    ICompressedImageWithoutRelationFields, IImagePhotographyType, Image_photography_types, 
    IRenderChangeImageDataFormListGroupItemOptions, IRenderChangeImageFormGroupRowOptions 
} from "@photographer-project/types";

export default function ImagesControl (): JSX.Element {
    const requiredImageFileTypesRef: RefObject<string[]> = useRef<string[]>([ 'image/jpg', 'image/jpeg', 'image/png' ]);

    const [ changeImageDataFormElementPEIsNone ] = useState<boolean>(true);
    const [ activeImageDataContainers, setActiveImageDataContainers ] = useState<number[]>([]);
    const [ widthOffset, setWidthOffset ] = useState<number>(0);
    const [ heightOffset, setHeightOffset ] = useState<number>(0);
    const [ imagePhotographyTypesData ] = useState<IImagePhotographyType[] | null>(null);
    const [ imageThumbnailStates ] = useState<{
        url: string | null;
        containerAnimation: boolean;
        containerIsVisible: boolean;
    }>({
        url: null,
        containerAnimation: false,
        containerIsVisible: false
    });
    const [ currentLoadedImageThumbnailOriginalName ] = useState<string | null>(null);
    const [ imagePhotographyTypeDescriptionPreviousValues ] = useState<{ value: string, unchanged: boolean }[]>([]);
    const [ spinnerHidden ] = useState<boolean>(true);
    const [ progressBarVisible ] = useState<boolean>(false);

    const compressedImagesListCount: number = useStoreSelectors('adminPanel', 'compressedImages', 'listCount');
    const dataIsLoaded: boolean = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'dataIsLoaded');
    const compressedImageList: ICompressedImageWithoutRelationFields[] = useStoreSelectors('adminPanel', 'compressedImages', 'list');
    const dataContainersAnimationCurrent: string[] = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'dataContainersAnimationCurrent');
    const thumbnailUrls: string[] = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'thumbnailUrls');
    const changeImageDataFormSubmitButtonsHiddenStatus: boolean[] = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'changeImageDataFormSubmitButtonsHiddenStatus');
    const containersDeleteStatus: boolean[] = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'containersDeleteStatus');
    const additionalIsExists: boolean = useStoreSelectors('adminPanel', 'compressedImages', 'additionalIsExists');
    const buttonsIsHidden: boolean = useStoreSelectors('adminPanel', 'compressedImagesExternalData', 'buttonsIsHidden');
    const fieldsDataTEST = useStoreSelectors('adminPanel', 'fieldsDataTEST');

    ///////////////////////// CHECK /////////////////////////////////

    const [ animationStates ] = useState<{
        image: Map<string, {
            show: 'hide' | 'show', delete: 'remove' | null, dataContainer: 'static' | 'dynamic'
        }>,
        imageThumbnail: 'visiable' | 'invisiable'
    }>({
        image: new Map(),
        imageThumbnail: 'invisiable'
    });

    ///////////////////////// CHECK /////////////////////////////////

    const { setCompressedImagesExternalData } = useStoreActions();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    function renderTooltipComponent (text: string, bodyElement: ReactElement<unknown, string | JSXElementConstructor<any>> | ((props: OverlayTriggerRenderProps) => ReactNode)): JSX.Element {
        return (
            <TooltipComponent 
                text={ text }
                placement={ 'auto' }
                bodyElement={ bodyElement }
            />
        );
    }

    function compressedImageDataContainerClick (index: number): void {
        const currentState: string = dataContainersAnimationCurrent[index];

        const changedArr = [ ...dataContainersAnimationCurrent ];
        changedArr[index] = currentState === 'showed' ? 'static' : 'showed';
        setCompressedImagesExternalData({ propName: 'dataContainersAnimationCurrent', propValue: changedArr, push: false });

        if ( currentState === 'static' ) setActiveImageDataContainers([ ...activeImageDataContainers, ...[ index ] ]);
        else setActiveImageDataContainers(activeImageDataContainers.filter(value => value !== index))

        if ( compressedImageList[index].displayType === 'vertical' ) {
            if ( currentState === 'showed' ) {
                setWidthOffset(0);
            } else {
                setWidthOffset(70); // 300;
            }
        }

        if ( compressedImageList[index].displayType === 'horizontal' ) {
            if ( currentState === 'showed' ) {
                setHeightOffset(0);
            } else {
                setHeightOffset(30);
            }
        }
    }

    /*
    function deleteImage (ev: SyntheticEvent, index: number): void {

    }
    */
    /*
    function changeImageDisplayTarget (ev: SyntheticEvent): void {

    }
    */
    /*
    function setPhotographyTypeImage (ev: SyntheticEvent): void {

    }
    */
    /*
    function changeImageFormControlChange (newImagePhotographyType: string, index: number): void {

    }
    */
    /*
    function getFullCompressedImagesData (isSearch: boolean, getParams: IGetFullCompressedImagesDataOptions, additionalImagesClick: boolean): void {

    }
    */
    /*
    function switchImageThumbnailContainerVisible (): void {

    }
    */
    /*
    function uploadImage (): void {

    }
    */
    /*
    function fileChange (): void {

    }
    */
    /*
    function loadAndShowImageThumbnail (): void {

    }
    */

    function renderImagePhotographyType (photographyType: Image_photography_types): JSX.Element {
        switch ( photographyType ) {
            case 'individual': { return <span>Add Translation</span> }
            case 'children': { return <span>Add Translation</span> }
            case 'wedding': { return <span>Add Translation</span> }
            case 'family': { return <span>Add Translation</span> }
        }
    }

    /*
    function imagePhotographyTypeDescriptionInput (photographyTypeName: Image_photography_types, index: number): void {

    }
    */
    /*
    function changePhotographyTypeDescription (ev: SyntheticEvent, index: number): void {

    }
    */
    /*
    function cancelUploadImage (): void {

    }
    */
    
    function renderChangeImageDataFormListGroupItem (options: IRenderChangeImageDataFormListGroupItemOptions): JSX.Element {
        const {
            originalName, colorVariant, iconElement, elementArrKey, imageIndexNumber, targetPage, 
            hiddenValue, buttonTypeIsSubmit, buttonDisableValue, buttonOnClickHandler
        } = options;

        return (
            <ListGroup.Item variant={ colorVariant } key={ elementArrKey }
                hidden={ hiddenValue }
            >
                {
                    renderTooltipComponent('Add Translation',
                        <Button type={ buttonTypeIsSubmit ? 'submit' : undefined }
                            data-originalImageName={ originalName }
                            data-targetPage={ targetPage }
                            data-image-index-number={ imageIndexNumber }
                            disabled={ buttonDisableValue }
                            onClick={ buttonOnClickHandler }
                        >
                            { iconElement }
                        </Button>
                    )
                }
            </ListGroup.Item>
        );
    }

    function renderFormSelectOptions (optionsText: [ string, string, string, string ], firstIsSelected?: boolean): JSX.Element {
        return (
            <>
                <option value='individual' selected={ firstIsSelected }>{ optionsText[0] }</option>
                <option value='children'>{ optionsText[1] }</option>
                <option value='wedding'>{ optionsText[2] }</option>
                <option value='family'>{ optionsText[3] }</option>
            </>
        );
    }

    function renderChangeImageFormGroupRow (options: IRenderChangeImageFormGroupRowOptions): JSX.Element {
        const { groups, controlType, imageIndex, controlChangeHandler } = options;

        function renderFormControl (controlName: string, inputValue?: string, inputClasses?: string): JSX.Element {
            switch ( controlType ) {
                case 'input': {
                    return (
                        <Form.Control readOnly plaintext size="lg"
                            id={ `${ controlName }_${ !containersDeleteStatus[imageIndex] ? '' : '_delete' }` }
                            value={ inputValue }
                            className={ inputClasses }
                        />
                    );
                }
                case 'select': {
                    return (
                        <Form.Select size="lg" 
                            id={ `${ controlName }_${ imageIndex }${ !containersDeleteStatus[imageIndex] ? '' : '_delete' }` }
                            onChange={ controlChangeHandler as ChangeEventHandler<HTMLSelectElement, HTMLSelectElement> }
                        >
                            {
                                controlName.includes('PhotographyType')
                                ?

                                renderFormSelectOptions([ 'Add Translation', 'Add Translation', 'Add Translation', 'Add Translation' ])

                                :

                                <>
                                    <option value='horizontal'>Add Translation</option>
                                    <option value='vertical'>Add Translation</option>
                                </>
                            }
                        </Form.Select>
                    );
                }
                case 'textarea': {
                    return (
                        <Form.Control as="textarea" size="lg" className='text-center'
                            id={ `${ controlName }_${ imageIndex }${ !containersDeleteStatus[imageIndex] ? '' : '_delete' }` }
                            placeholder={ 'Add Translation' }
                            onChange={ controlChangeHandler as ChangeEventHandler<HTMLInputElement, HTMLInputElement> }
                        />
                    );
                }
            }
        }

        function renderFormGroup (controlName: string, labelColClass: string, labelText: string, divColClass: string): JSX.Element {
            return (
                <Form.Group as={ Col } controlId={ `select-${ controlName }` } className='row'>
                    <Form.Label className={ `${ labelColClass } col-form-label` }>
                        { labelText }
                    </Form.Label>
                    <div className={ divColClass }>
                        {
                            renderFormControl(controlName)
                        }
                    </div>
                </Form.Group>
            );
        }

        return (
            <Row className='gx-0 mb-2 w-100'>
                {
                    groups.length === 1
                    ?

                    renderFormGroup(groups[0].controlName, groups[0].labelColClass, groups[0].labelText, groups[0].divColClass)

                    :

                    groups.map(data => renderFormGroup(
                        data.controlName, data.labelColClass, data.labelText, data.divColClass
                    ))
                }
            </Row>
        );
    }

    function getImageContainersAnimationState (animationType: 'show', currentImageName: string): 'hide' | 'show'
    function getImageContainersAnimationState (animationType: 'delete', currentImageName: string): 'remove' | null
    function getImageContainersAnimationState (animationType: 'dataContainer', currentImageName: string): 'static' | 'dynamic'
    function getImageContainersAnimationState (animationType: 'imageThumbnail', currentImageName?: string): 'visiable' | 'invisiable'
    function getImageContainersAnimationState (animationType: 'show' | 'delete' | 'dataContainer' | 'imageThumbnail', currentImageName?: string
    ): ( 'hide' | 'show' ) | ( 'remove' | null ) | ( 'static' | 'dynamic' ) | ( 'visiable' | 'invisiable' ) {
        switch ( animationType ) {
            case 'show': {
                return animationStates.image.get(currentImageName!)?.show ?? 'hide';
            }
            case 'delete': {
                return animationStates.image.get(currentImageName!)?.delete ?? null;
            }
            case 'dataContainer': {
                return animationStates.image.get(currentImageName!)?.dataContainer ?? 'static';
            }
            case 'imageThumbnail': {
                return animationStates.imageThumbnail;
            }
        }
    }

    return (
        <>
            {
                compressedImagesListCount !== 0
                ?

                <div className='w-100' id="compressedImagesDataContainer">
                    {
                        dataIsLoaded
                        ?

                        <Form noValidate className={ `w-100 d-flex flex-row flex-wrap justify-content-center
                            ${ changeImageDataFormElementPEIsNone ? 'pe-none' : '' }
                        `}>
                            {
                                compressedImageList.map(( data, index ) => (
                                    <div key={ data.name } className={ `position-relative p-2 compressedImageContainer
                                        ${
                                            activeImageDataContainers.length !== 0 && activeImageDataContainers.includes(index) && dataContainersAnimationCurrent[index] === 'static'
                                            ? 'z-index-negative' : ''
                                        }
                                        ${ getImageContainersAnimationState('show', data.name) }
                                        ${ getImageContainersAnimationState('delete', data.name) }
                                    `}>
                                        <>
                                            {
                                                thumbnailUrls[index]
                                                ?

                                                <div className={ `position-absolute bottom-0 start-0 pb-2 w-100
                                                    ${
                                                        activeImageDataContainers.length !== 0 && activeImageDataContainers.includes(index) && dataContainersAnimationCurrent[index] === 'showed'
                                                        ? 'z-2' : ''
                                                    }
                                                `}>
                                                    <Button size="lg" className='pe-2 pb-0 text-info pe-none'>
                                                        {
                                                            data.displayType === 'horizontal'
                                                            ?

                                                            <i className='bi bi-image-fill' />

                                                            :

                                                            <i className='bi bi-file-image-fill' />
                                                        }
                                                    </Button>
                                                    { 
                                                        renderTooltipComponent('Add Translation',
                                                            <Button size="lg" className='ps-2 pb-0 text-info'
                                                                onClick={ () => compressedImageDataContainerClick(index) }
                                                            >
                                                                <i className='bi bi-pencil-square' />
                                                            </Button>
                                                        ) 
                                                    }
                                                    <Button size="lg" className='pb-0 float-end text-warning pe-none'>
                                                        <span className='fw-bold'>
                                                            №{ index + 1 }
                                                        </span>
                                                    </Button>
                                                </div>

                                                :

                                                null
                                            }
                                            <Image src={ thumbnailUrls[index] } fluid alt="" className={`${ 
                                                dataContainersAnimationCurrent[index] === 'showed' ? 'opacity-25' : '' 
                                            }`}/>
                                            <div
                                                className={ `position-absolute top-50 start-50 translate-middle d-flex
                                                    px-3 pt-2 border border-3 border-secondary rounded-5 bg-light 
                                                    bg-gradient bg-opacity-50 compressedImageData invisible
                                                    ${
                                                        activeImageDataContainers.length !== 0 && activeImageDataContainers.includes(index) 
                                                        && dataContainersAnimationCurrent[index] === 'showed'
                                                        ? 'z-1' : ''
                                                    }
                                                    ${ getImageContainersAnimationState('dataContainer', data.name) }
                                                `}
                                                style={{
                                                    '--w-offset': `${ widthOffset }%`,
                                                    '--h-offset': `${ heightOffset }%`,
                                                } as CSSProperties }
                                            >
                                                <div className='w-100 d-flex flex-column'>
                                                    <ListGroup horizontal className='w-100 justify-content-between overflow-x-auto'
                                                        id={ `imageControlButtonList_${ index }` }
                                                    >
                                                        {
                                                            renderChangeImageDataFormListGroupItem(
                                                                {
                                                                    originalName: data.originalName,
                                                                    colorVariant: 'success',
                                                                    iconElement: <i className='bi bi-check-square' />,
                                                                    tooltipText: 'Add Translation',
                                                                    hiddenValue: changeImageDataFormSubmitButtonsHiddenStatus[index],
                                                                    buttonTypeIsSubmit: true,
                                                                    buttonDisableValue: changeImageDataForm.invalid
                                                                }
                                                            )
                                                        }
                                                        {
                                                            renderChangeImageDataFormListGroupItem(
                                                                {
                                                                    originalName: data.originalName,
                                                                    colorVariant: 'danger',
                                                                    iconElement: <i className='bi bi-trash' />,
                                                                    tooltipText: 'Add Translation',
                                                                    imageIndexNumber: index,
                                                                    buttonOnClickHandler: ( ev ) => deleteImage(ev, index)
                                                                }
                                                            )
                                                        }
                                                        {
                                                            !data.displayedOnHomePage
                                                            ?

                                                            renderChangeImageDataFormListGroupItem(
                                                                {
                                                                    originalName: data.originalName,
                                                                    colorVariant: 'warning',
                                                                    iconElement: <i className='bi bi-house-add' />,
                                                                    tooltipText: 'Add Translation',
                                                                    imageIndexNumber: index,
                                                                    targetPage: 'home',
                                                                    buttonOnClickHandler: changeImageDisplayTarget
                                                                }
                                                            )

                                                            :

                                                            null
                                                        }
                                                        {
                                                            !data.displayedOnGalleryPage
                                                            ?

                                                            renderChangeImageDataFormListGroupItem(
                                                                {
                                                                    originalName: data.originalName,
                                                                    colorVariant: 'warning',
                                                                    iconElement: <i className='bi bi-images' />,
                                                                    tooltipText: 'Add Translation',
                                                                    imageIndexNumber: index,
                                                                    targetPage: 'gallery',
                                                                    buttonOnClickHandler: changeImageDisplayTarget
                                                                }
                                                            )

                                                            :

                                                            null
                                                        }
                                                        {
                                                            data.displayedOnHomePage || data.displayedOnGalleryPage
                                                            ?

                                                            renderChangeImageDataFormListGroupItem(
                                                                {
                                                                    originalName: data.originalName,
                                                                    colorVariant: 'warning',
                                                                    iconElement: <i className='bi bi-archive' />,
                                                                    tooltipText: 'Add Translation',
                                                                    imageIndexNumber: index,
                                                                    targetPage: 'original',
                                                                    buttonOnClickHandler: changeImageDisplayTarget
                                                                }
                                                            )

                                                            :

                                                            null
                                                        }
                                                        {
                                                            imagePhotographyTypesData?.map(internalData =>
                                                                renderChangeImageDataFormListGroupItem(
                                                                    {
                                                                        originalName: data.originalName,
                                                                        colorVariant: 'secondary',
                                                                        iconElement: <i className='bi bi-camera' />,
                                                                        tooltipText: 'Add Translation',
                                                                        elementArrKey: internalData.name,
                                                                        buttonOnClickHandler: setPhotographyTypeImage
                                                                    }
                                                                )
                                                            )
                                                        }
                                                    </ListGroup>
                                                </div>
                                            </div>
                                            <div className='h-75 w-100 align-self-center mt-1 mb-5 fw-semibold overflow-x-hidden overflow-y-auto'>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-staticOriginalName" className='row'>
                                                        <Form.Label className='col-sm-7 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-5'>
                                                            <Form.Control readOnly plaintext size="lg"
                                                                id={ `staticOriginalName_${ index }${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                value={ data.originalName }
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-staticOriginalSize" className='row'>
                                                        <Form.Label className='col-sm-8 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-4'>
                                                            <Form.Control readOnly plaintext size="lg"
                                                                id={ `staticOriginalSize_${ index }${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                value={ data.originalSize | imageSize }
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-inputChangePhotographyType" className='row'>
                                                        <Form.Label className='col-sm-6 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-6' formArrayName="newImagePhotographyType">
                                                            <Form.Select size="lg" 
                                                                id={ `inputChangePhotographyType_${ index }${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                onChange={ () => changeImageFormControlChange('newImagePhotographyType', index) }
                                                            >
                                                                {
                                                                    renderFormSelectOptions([ 'Add Translation', 'Add Translation', 'Add Translation', 'Add Translation' ])
                                                                }
                                                            </Form.Select>
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-inputChangeDisplayType" className='row'>
                                                        <Form.Label className='col-sm-6 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-6' formArrayName="newImageDisplayType">
                                                            <Form.Select size="lg" 
                                                                id={ `inputChangeDisplayType_${ index }${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                onChange={ () => changeImageFormControlChange('newImageDisplayType', index) }
                                                            >
                                                                <option value='horizontal'>Add Translation</option>
                                                                <option value='vertical'>Add Translation</option>
                                                            </Form.Select>
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-inputChangeImageDescription" className='row'>
                                                        <Form.Label className='col-sm-4 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-8' formArrayName="newImageDescription">
                                                            <Form.Control as="textarea" size="lg" className='text-center'
                                                                id={ `inputChangeImageDescription_${ index }${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                placeholder={ 'Add Translation' }
                                                                onChange={ () => changeImageFormControlChange('newImageDescription', index) }
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-staticUploadDate" className='row'>
                                                        <Form.Label className='col-sm-7 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-5'>
                                                            <Form.Control readOnly plaintext size="lg"
                                                                id={ `staticUploadDate_${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                value={ data.uploadDate | date:'d.M.yy, H:mm' }
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                                <Row className='gx-0 mb-2 w-100'>
                                                    <Form.Group as={ Col } controlId="select-staticDisplayedOnHomePage" className='row'>
                                                        <Form.Label className='col-sm-8 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-4'>
                                                            <Form.Control readOnly plaintext size="lg"
                                                                id={ `staticDisplayedOnHomePage_${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                value={ data.displayedOnHomePage | boolean }
                                                                className={`
                                                                    ${ data.displayedOnHomePage ? 'text-success' : '' }

                                                                    ${ !data.displayedOnHomePage ? 'text-danger' : ''}
                                                                `}
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                    <Form.Group as={ Col } controlId="select-staticDisplayedOnGalleryPage" className='row'>
                                                        <Form.Label className='col-sm-8 col-form-label'>
                                                            Add Translation
                                                        </Form.Label>
                                                        <div className='col-sm-4'>
                                                            <Form.Control readOnly plaintext size="lg"
                                                                id={ `staticDisplayedOnGalleryPage_${ !containersDeleteStatus[index] ? '' : '_delete' }` }
                                                                value={ data.displayedOnGalleryPage | boolean }
                                                                className={`
                                                                    ${ data.displayedOnGalleryPage ? 'text-success' : '' }

                                                                    ${ !data.displayedOnGalleryPage ? 'text-danger' : ''}
                                                                `}
                                                            />
                                                        </div>
                                                    </Form.Group>
                                                </Row>
                                            </div>
                                        </>
                                    </div>
                                ))
                            }
                        </Form>

                        :

                        null
                    }
                    {
                        additionalIsExists
                        ?

                        <div className='w-100 text-center' hidden={ buttonsIsHidden }>
                            <Button variant="outline-info" className='w-50 my-3 shadow'
                                onClick={
                                    () => getFullCompressedImagesData(false, {
                                        dateFrom: fieldsDataTEST.dateFrom.value,
                                        dateUntil: fieldsDataTEST.dateUntil.value,
                                        photographyTypes: fieldsDataTEST.photographyTypes.value,
                                        displayTypes: fieldsDataTEST.displayTypes.value,
                                        sortBy: fieldsDataTEST.sortBy.value
                                    }, true)
                                }
                            >
                                Add Translation
                            </Button>
                        </div>

                        :

                        null
                    }
                </div>

                :

                <div className='noContentBlock text-center text-danger fs-4 p-4'>
                    <span className='fw-bold'>
                        Add Translation
                    </span>
                </div>
            }
            <Col className={ `col-8 col-sm-8 col-md-8 col-lg-6 col-xl-6 col-xxl-5 position-fixed z-3 d-flex flex-column imageThumbnaiContainer
                    ${ !imageThumbnailStates.containerIsVisible ? 'invisible' : '' }
                    ${ getImageContainersAnimationState('imageThumbnail') }
                `}
            >
                <div className='d-flex flex-row align-items-center text-bg-secondary text-center rounded-top'>
                    <div className='flex-grow-1'>
                        <span className='fst-italic float-start ms-2'>{ currentLoadedImageThumbnailOriginalName }</span>
                        <span className='fw-semibold'>Add Translation</span>
                    </div>
                    <Button className='float-end text-white'
                        style={{
                            transform: 'scale(1.5)'
                        }}
                        onClick={ switchImageThumbnailContainerVisible }
                    >
                        <i className='bi bi-x-lg' />
                    </Button>
                </div>
                <div>
                    <Image src={ imageThumbnailStates.url ?? '' } fluid thumbnail alt="" />
                </div>
            </Col>
            {
                renderTooltipComponent('Add Translation',
                    <Accordion className='align-self-center my-4 w-50' id="uploadImageAccordion"
                        hidden={ buttonsIsHidden }
                    >
                        <Accordion.Item eventKey="uploadImageForm">
                            <Accordion.Header>
                                <i className='bi bi-plus-lg mx-auto' style={{
                                    transform: 'scale(2.5)'
                                }}/>
                            </Accordion.Header>
                            <Accordion.Body>
                                <Form noValidate onSubmit={ uploadImage }>
                                    <Form.Group controlId="select-inputPhotographyType" className='form-floating mb-3'>
                                        <Form.Select id="inputPhotographyType" formControlName="imagePhotographyType">
                                            {
                                                renderFormSelectOptions([ 'Add Translation', 'Add Translation', 'Add Translation', 'Add Translation' ], true)
                                            }
                                        </Form.Select>
                                        <Form.Label>
                                            Add Translation
                                        </Form.Label>
                                        <Alert variant='warning' show={} hidden={}> /* ngIf="uploadImageForm.controls['imagePhotographyType'].invalid && uploadImageForm.controls['imagePhotographyType'].touched */
                                            Add Translation
                                        </Alert>
                                    </Form.Group>
                                    <Form.Group controlId="select-inputDisplayType" className='form-floating mb-3'>
                                        <Form.Select id="inputDisplayType" formControlName="imageDisplayType">
                                            <option value='horizontal' selected>Add Translation</option>
                                            <option value='vertical'>Add Translation</option>
                                        </Form.Select>
                                        <Form.Label>
                                            Add Translation
                                        </Form.Label>
                                        <Alert variant='warning' show={} hidden={}> /* ngIf="uploadImageForm.controls['imageDisplayType'].invalid && uploadImageForm.controls['imageDisplayType'].touched */
                                            Add Translation
                                        </Alert>
                                    </Form.Group>
                                    <Form.Group controlId="select-image" className='mb-3'>
                                        <Form.Control type="file" accept={ requiredImageFileTypesRef.current.join(', ') } id="inputImage"
                                            onChange={ fileChange }
                                            formControlName="image" 
                                        />
                                        <Alert variant='warning' show={} hidden={}> /* ngIf="uploadImageForm.controls['image'].invalid && uploadImageForm.controls['image'].touched */
                                            Add Translation
                                        </Alert>
                                    </Form.Group>
                                    <Form.Group controlId="select-imageDescription" className='form-floating mb-3'>
                                        <Form.Control id="inputImageDescription" formControlName="imageDescription" />
                                        <Form.Label>
                                            Add Translation
                                        </Form.Label>
                                    </Form.Group>
                                    <div className='text-center'>
                                        <Button variant="primary" disabled={ uploadImageForm.invalid || uploadImageButtonIsDisabled }>
                                            Add Translation
                                        </Button>
                                    </div>
                                </Form>
                            </Accordion.Body>
                        </Accordion.Item>
                    </Accordion>
                )
            }
            {
                imagePhotographyTypesData && imagePhotographyTypesData.length !== 0 && imagePhotographyTypeDescriptionPreviousValues 
                && imagePhotographyTypeDescriptionPreviousValues.length !== 0
                ?

                <div id="photographyTypesImages">
                    <Table responsive>
                        <caption>Add Translation</caption>
                        <thead>
                            <tr>
                                <th></th>
                                <th>Add Translation</th>
                                <th>Add Translation</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                imagePhotographyTypesData.map(( data, index ) => (
                                    <tr key={ index }>
                                        <td>
                                            <Button data-originalImageName={ data.compressedImageOriginalName } onClick={ loadAndShowImageThumbnail }>
                                                <i className='bi bi-image'></i>
                                            </Button>
                                        </td>
                                        <td>
                                            { renderImagePhotographyType(data.name) }
                                        </td>
                                        <td className='text-nowrap align-top'>
                                            <div className='d-inline-flex align-items-center'>
                                                <Accordion className='imagePhotographyTypeDescriptionAccordion' style={{ width: '300px' }}>
                                                    <Accordion.Item eventKey="imagePhotographyTypeDescription">
                                                        <Accordion.Header></Accordion.Header>
                                                        <Accordion.Body>
                                                            <Form.Control as="textarea" 
                                                                id={ `${ data.name }inputPhotographyTypeDescription` }
                                                                value={ data.description ?? '' }
                                                                data-photography-type-name={ data.name }
                                                                onInput={ () => imagePhotographyTypeDescriptionInput(data.name, index) }
                                                            >
                                                                { data.description }
                                                            </Form.Control>
                                                        </Accordion.Body>
                                                    </Accordion.Item>
                                                </Accordion>
                                                <div className='d-flex ms-2'>
                                                    <div className='align-self-center text-center'>
                                                        {
                                                            renderTooltipComponent('Add Translation',
                                                                <Button variant="success" size="sm"
                                                                    data-photography-type-name={ data.name }
                                                                    hidden={ imagePhotographyTypeDescriptionPreviousValues[index].unchanged }
                                                                    onClick={ ev => changePhotographyTypeDescription(ev, index) }
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="currentColor" className='bi bi-check-lg' viewBox="0 0 16 16">
                                                                        <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"/>
                                                                    </svg>
                                                                </Button>
                                                            )
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            {
                                                data.compressedImageOriginalName
                                                ?

                                                <span>{ data.compressedImageOriginalName }</span>

                                                :

                                                <span>
                                                    <i className='bi bi-dash-lg text-black' />
                                                </span>
                                            }
                                        </td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </Table>
                </div>

                :

                null
            }
            <div className={ `d-flex align-items-center position-fixed top-50 start-50 translate-middle z-2
                ${ spinnerHidden ? 'visually-hidden' : '' }
            `}>
                <strong className='text-info fs-4' role="status">Add Translation</strong>
                <Spinner animation="border" variant="info" />
            </div>
            <div className={` text-bg-secondary position-fixed top-50 start-50 translate-middle z-2 p-3 rounded w-75
                    ${ !progressBarVisible ? 'visually-hidden' : '' }
                `}
                id="ngbProgressbarContainer"
            >
                <span className='fw-semibold'>Add Translation</span>
                <ProgressBar variant="primary" now={ progressBarValue } label={ `${ progressBarValue }%` } 
                    max={ 100 } className='mt-3 w-100' style={{ height: '1.5rem' }}
                />
                <Button variant="warning" className='mt-2 text-center' onClick={ cancelUploadImage }>
                    Add Translation
                </Button>
            </div>
        </>
    );
}