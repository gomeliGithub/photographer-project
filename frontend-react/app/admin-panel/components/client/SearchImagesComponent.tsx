'use client';

import { useState } from "react";
import type { JSX, SyntheticEvent } from "react";
import { Button, Col, Form, Offcanvas, Row } from "react-bootstrap";

import { useStoreSelectors } from "@/app/common/hooks/useStoreSelectors";
import { useStoreActions } from "@/app/common/hooks/useStoreActions";

import type { 
    ICompressedImageWithoutRelationFields,
    IFullCompressedImageData,
    IGetFullCompressedImagesDataOptions,
    Image_display_types, Image_photography_types, ISearchImagesComponentProps, ISearchImagesFormValidatedData, 
    TSearchImagesFormFieldsTEST, TSortBy_Types
} from "@photographer-project/types";

import { environment } from "@/app/environment";

export default function SearchImagesComponent (props: ISearchImagesComponentProps): JSX.Element {
    const [ isValidated, setIsValidated ] = useState<boolean>(false);
    const [ resetButtonIsDisabled, setResetButtonIsDisabled ] = useState<boolean>(true);

    const isShow: boolean = useStoreSelectors('adminPanel', 'open');
    // const currentFieldsData: TSearchImagesFormFields = useStoreSelectors('searchImagesForm', 'fieldsData');
    const currentFieldsDataTEST: TSearchImagesFormFieldsTEST = useStoreSelectors('adminPanel', 'fieldsDataTEST');
    const prevPhotographyTypesNotChange: boolean = useStoreSelectors('adminPanel', 'prevPhotographyTypesNotChange');
    const prevDisplayTypesNotChange: boolean = useStoreSelectors('adminPanel', 'prevDisplayTypesNotChange');
    const currentCompressedImagesList: ICompressedImageWithoutRelationFields[] = useStoreSelectors('adminPanel', 'compressedImages', 'list');
    const currentCompressedImagesListCount: number = useStoreSelectors('adminPanel', 'compressedImages', 'listCount');
    const additionalImagesIsExists: boolean = useStoreSelectors('adminPanel', 'compressedImages', 'additionalIsExists');
    
    const { 
        openModal, openSearchImagesForm, closeSearchImagesForm, 
        setFieldsDataTEST, setPrevPhotographyTypesNotChange, setPrevDisplayTypesNotChange,
        setCompressedImages
    } = useStoreActions();

    const { imagePhotographyTypes, imageDisplayTypes, sortBy_TypesArr } = props;

    function handleShow (): void {
        openSearchImagesForm();
    }

    function handleClose (): void {
        closeSearchImagesForm();
    }

    function handleSubmit (ev: SyntheticEvent): void {
        if ( !isValidated ) openModal({ title: 'Add Translation', type: 'warning' });
        else {
            setResetButtonIsDisabled(true);

            checkChangesInPreviousPhotographyTypes();
            checkChangesInPreviousDisplayTypes();

            const { dateFrom, dateUntil, photographyTypes, displayTypes, sortBy } = currentFieldsDataTEST;
            const validatedFieldsData: ISearchImagesFormValidatedData = {
                dateFrom: dateFrom.value ? new Date(dateFrom.value) : undefined,
                dateUntil: dateUntil.value ? new Date(dateUntil.value) : undefined,
                photographyTypes: photographyTypes.value ?? undefined,
                displayTypes: displayTypes.value ?? undefined,
                sortBy: sortBy.value ?? undefined
            };

            if ( !prevPhotographyTypesNotChange ) setFieldsDataTEST({ fieldName: 'photographyTypes', propName: 'prevValue', propValue: photographyTypes.value });
            if ( !prevDisplayTypesNotChange ) setFieldsDataTEST({ fieldName: 'displayTypes', propName: 'prevValue', propValue: displayTypes.value });

            if ( photographyTypes.value?.length === 0 ) setFieldsDataTEST({ fieldName: 'photographyTypes', propName: 'value', propValue: null});
            if ( displayTypes.value?.length === 0 ) setFieldsDataTEST({ fieldName: 'displayTypes', propName: 'value', propValue: null })
                
            getFullCompressedImagesData(true, {
                dateFrom: validatedFieldsData.dateFrom,
                dateUntil: validatedFieldsData.dateUntil,
                photographyTypes: validatedFieldsData.photographyTypes,
                displayTypes: validatedFieldsData.displayTypes,
                sortBy: validatedFieldsData.sortBy
            }, false);
        }
    }

    function checkChangesInPreviousPhotographyTypes (): void {
        const { photographyTypes } = currentFieldsDataTEST;
        const curPhotographyTypeValue: Image_photography_types[] | null = photographyTypes.value;
        const prevPhotographyTypeValue: Image_photography_types[] | null = photographyTypes.prevValue;

        let result: boolean = false;
    
        if ( curPhotographyTypeValue && prevPhotographyTypeValue ) {
            if ( prevPhotographyTypeValue.length !== 0 && prevPhotographyTypeValue.length === curPhotographyTypeValue.length ) {
                result = prevPhotographyTypeValue.every(data => curPhotographyTypeValue.includes(data));
            } else result = false;
        }

        setPrevPhotographyTypesNotChange(result);
    }

    function checkChangesInPreviousDisplayTypes (): void {
        const { displayTypes } = currentFieldsDataTEST;
        const curDisplayTypes: Image_display_types[] | null = displayTypes.value;
        const prevDisplayTypes: Image_display_types[] | null = displayTypes.prevValue;

        let result: boolean = false;

        if ( curDisplayTypes && prevDisplayTypes ) {
            if ( prevDisplayTypes.length !== 0 && prevDisplayTypes.length === curDisplayTypes.length ) {
                result = prevDisplayTypes.every(data => curDisplayTypes.includes(data));
            } else result = false;
        }

        setPrevDisplayTypesNotChange(result);
    }

    //////////// CHECK ADD IN REDUX STORE OR NO ////////////
    const compressedImagesStates: {
        containersAnimationCurrent: string[];
        dataContainersAnimationCurrent: string[];
        containersDeleteStatus: boolean[];
        thumbnailUrls: string[];
        containerAnimationIsDone: boolean;
        buttonsIsHidden: boolean;
        dataIsLoaded: boolean
    } = { }

    let currentLoadedImageThumbnailOriginalName: string;
    let spinnerHidden: boolean = true;

    const imageThumbnailStates: {
        url: string | null;
        containerAnimation: boolean;
        containerIsVisible: boolean;
    } = {
        url: null,
        containerAnimation: false,
        containerIsVisible: false
    }
    //////////// CHECK ADD IN REDUX STORE OR NO ////////////

    async function getFullCompressedImagesData (isSearch: boolean, getParams?: IGetFullCompressedImagesDataOptions, additionalImagesClick: boolean = false, reversePush = false, getFirst = false): Promise<void> {

        let imagesExistsCount: number = currentCompressedImagesList.length;
        
        if ( isSearch ) imagesExistsCount = prevPhotographyTypesNotChange && prevDisplayTypesNotChange ? currentCompressedImagesList.length : 0;

        changeDocumentBodyUserInteractions();

        if ( additionalImagesClick ) {
            checkChangesInPreviousPhotographyTypes();
            checkChangesInPreviousDisplayTypes();
        }

        const params = new URLSearchParams();

        if ( getParams ) {
            if ( getParams.imagesLimit ) params.append('imagesLimit', getParams.imagesLimit.toString());
            if ( getParams.imagesExistsCount ) params.append('imagesExistsCount', getParams.imagesExistsCount.toString());
            if ( getParams.dateFrom ) params.append('dateFrom', getParams.dateFrom.toUTCString());
            if ( getParams.dateUntil ) params.append('dateUntil', getParams.dateUntil.toUTCString());
            if ( getParams.photographyTypes ) params.append('photographyTypes', JSON.stringify(getParams.photographyTypes));
            if ( getParams.displayTypes ) params.append('displayTypes', JSON.stringify(getParams.displayTypes));
            if ( getParams.sortBy ) params.append('sortBy', getParams.sortBy);
        }

        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/admin-panel/getFullCompressedImagesList?${ params.toString() }`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });

            if ( res.status === 200 ) {
                setResetButtonIsDisabled(false);

                const imageData: IFullCompressedImageData = await res.json();

                if ( ( isSearch && ( !prevPhotographyTypesNotChange || !prevDisplayTypesNotChange ) ) || !additionalImagesIsExists ) {
                    setCompressedImages({ propName: 'list', propValue: imageData.imagesList });
                    
                    if ( currentCompressedImagesList.length > 0 ) {
                        compressedImagesStates.thumbnailUrls = [];
                        compressedImagesStates.containersAnimationCurrent = [];
                        compressedImagesStates.containersDeleteStatus = [];

                        await loadAndShowImageThumbnailRecursive(currentCompressedImagesList, 0);
                    } else changeDocumentBodyUserInteractions();

                    currentCompressedImagesList.forEach(() => {
                        compressedImagesStates.containersAnimationCurrent.push('leave');
                        compressedImagesStates.containersDeleteStatus.push(false);
                    });

                    compressedImagesStates.containerAnimationIsDone = false;

                    currentCompressedImagesList.forEach(() => {
                        componentThis.changeImageDataFormSubmitButtonsHiddenStatus.push(true);
                        compressedImagesStates.dataContainersAnimationCurrent.push('static');
                    });
                } else {
                    compressedImagesStates.buttonsIsHidden = true;

                    // setCompressedImages({ propName: 'list', propValue: ...imageData.imagesList }); //// ADD Push Parameter
                    if ( !reversePush ) componentThis.fullCompressedImagesStates.list.push(...imageData.imagesList);
                    else componentThis.fullCompressedImagesStates.list.unshift(...imageData.imagesList);

                    const newFullCompressedImagesList: ICompressedImageWithoutRelationFields[] = currentCompressedImagesList.slice(getParams?.imagesExistsCount);

                    if ( !reversePush ) newFullCompressedImagesList.forEach(() => {
                        compressedImagesStates.containersAnimationCurrent.push('leave');
                        compressedImagesStates.containersDeleteStatus.push(false);
                    });
                    else newFullCompressedImagesList.forEach(() => {
                        compressedImagesStates.containersAnimationCurrent.unshift('leave');
                        compressedImagesStates.containersDeleteStatus.unshift(false);
                    });

                    compressedImagesStates.containerAnimationIsDone = false;

                    if ( !getFirst ) await loadAndShowImageThumbnailRecursive(newFullCompressedImagesList, 0);

                    if ( !reversePush ) imageData.imagesList.forEach(() => {
                        componentThis.changeImageDataFormSubmitButtonsHiddenStatus.push(true);
                        compressedImagesStates.dataContainersAnimationCurrent.push('static');
                    });
                    else imageData.imagesList.forEach(() => {
                        componentThis.changeImageDataFormSubmitButtonsHiddenStatus.unshift(true);
                        compressedImagesStates.dataContainersAnimationCurrent.unshift('static');
                    });

                    if ( getFirst ) {
                        compressedImagesStates.containersDeleteStatus[compressedImagesStates.containersDeleteStatus.length - 1] = true;

                        currentCompressedImagesList.splice(currentCompressedImagesList.length - 1, 1);

                        await loadAndShowImageThumbnail(true, imageData.imagesList[0].originalName, currentCompressedImagesList, 0, true);

                        compressedImagesStates.thumbnailUrls.splice(compressedImagesStates.thumbnailUrls.length - 1, 1);
                        compressedImagesStates.containersAnimationCurrent.splice(compressedImagesStates.containersAnimationCurrent.length - 1, 1);
                        componentThis.changeImageDataFormSubmitButtonsHiddenStatus.splice(componentThis.changeImageDataFormSubmitButtonsHiddenStatus.length - 1, 1);
                        compressedImagesStates.dataContainersAnimationCurrent.splice(compressedImagesStates.dataContainersAnimationCurrent.length - 1, 1);
                        compressedImagesStates.containersDeleteStatus.splice(compressedImagesStates.containersDeleteStatus.length - 1, 1);
                    }
                }

                setCompressedImages({ propName: 'listCount', propValue: imageData.count });
                setCompressedImages({ propName: 'additionalIsExists', propValue: imageData.additionalImagesIsExists });

                compressedImagesStates.dataIsLoaded = true;
            }
        } catch {

        }
    }

    function changeDocumentBodyUserInteractions (): void {
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        const documentBody: HTMLElement | undefined = document?.body as HTMLElement | undefined;
        if ( documentBody ) {
            if ( documentBody.classList.contains('pe-none') ) documentBody.classList.remove('pe-none');
            else documentBody.classList.add('pe-none');
        }
    }

    async function loadAndShowImageThumbnailRecursive (compressedImagesList: ICompressedImageWithoutRelationFields[], currentIndex: number): Promise<void> {
        await loadAndShowImageThumbnail(true, compressedImagesList[currentIndex].originalName, compressedImagesList, currentIndex);
    }

    const imageButton: HTMLButtonElement | null = null; ////////////////////// CHECK!!!!!!!!!!!!!!!!!!!!!!!!!!!

    async function loadAndShowImageThumbnail (recursive: boolean, originalName?: string, compressedImagesList?: ICompressedImageWithoutRelationFields[], currentIndex?: number, oneRecursiveCall: boolean = false): Promise<void> {
        const originalImageName: string | null = originalName ?? ( imageButton as HTMLButtonElement ).getAttribute('originalImageName');
        
        if ( originalImageName !== null ) {
            currentLoadedImageThumbnailOriginalName = originalImageName;
            spinnerHidden = false;

            const params: URLSearchParams = new URLSearchParams();
            params.append('originalName', originalImageName);

            try {
                const res: Response = await fetch(`${ environment.apiServerURL }/admin-panel/getImageThumbnail?${ params.toString() }`, {
                    method: 'GET',
                    headers: { 'Accept': 'application/octet-stream' }
                });

                if ( res.status === 200 ) {
                    const imageThumbnailBlob: Blob = await res.blob();

                    const reader = new FileReader();
                    reader.readAsDataURL(imageThumbnailBlob);
                    reader.onload = event => {
                        spinnerHidden = true;

                        if ( !recursive ) {
                            imageThumbnailStates.url = ( event.target as FileReader ).result as string;
            
                            imageThumbnailStates.containerIsVisible = true;
                                    
                            switchImageThumbnailContainerVisible();
                        } else {
                            if ( !oneRecursiveCall ) {
                                compressedImagesStates.thumbnailUrls.push(( event.target as FileReader ).result as string);
            
                                ( currentIndex as number ) += 1;

                                console.log(compressedImagesStates.thumbnailUrls);
                
                                if ( ( currentIndex as number ) === compressedImagesList?.length ) {
                                    changeDocumentBodyUserInteractions();

                                    return;
                                } else loadAndShowImageThumbnailRecursive(compressedImagesList as ICompressedImageWithoutRelationFields[], currentIndex as number);
                            } else {
                                compressedImagesStates.thumbnailUrls.unshift(( event.target as FileReader ).result as string);

                                changeDocumentBodyUserInteractions();
                            }
                        }
                    };  
                } else {
                    spinnerHidden = true;

                    if ( err instanceof HttpErrorResponse && err.status === 409) this._appService.createWarningModal(this._appService.getTranslations('ADMINPANEL.PREVIOUSACTIVEIMAGEOPERATIONSMESSAGES.GETTHUMBNAIL'));
                    else this._appService.createErrorModal();
                }
            } catch {

            }
        }
    }

    function switchImageThumbnailContainerVisible (): void {
        imageThumbnailStates.containerAnimation = !imageThumbnailStates.containerAnimation;
    }

    function searchImagesFormReset (): void {

    }

    function renderImagePhotographyType (photographyType: Image_photography_types): JSX.Element {
        switch ( photographyType ) {
            case 'individual': { return <span>Add Translation</span> }
            case 'children': { return <span>Add Translation</span> }
            case 'wedding': { return <span>Add Translation</span> }
            case 'family': { return <span>Add Translation</span> }
        }
    }

    function renderSortByType (sortByType: TSortBy_Types): JSX.Element {
        switch ( sortByType ) {
            case 'originalName': { return <span>Add Translation</span> }
            case 'originalSize': { return <span>Add Translation</span> }
            case 'photographyType': { return <span>Add Translation</span> }
            case 'displayType': { return <span>Add Translation</span> }
            case 'uploadDate': { return <span>Add Translation</span> }
            case 'displayedOnHomePage': { return <span>Add Translation</span> }
            case 'displayedOnGalleryPage': { return <span>Add Translation</span> }
        }
    }

    return (
        <>
            <Button variant="primary" onClick={ handleShow }>
                Launch
            </Button>
            <Offcanvas show={ isShow } onHide={ handleClose }>
                <Offcanvas.Header closeButton>
                    <Offcanvas.Title>
                        <h4>
                            Add Translation
                        </h4>
                    </Offcanvas.Title>
                </Offcanvas.Header>
                <Offcanvas.Body>
                    <div>
                        <Form noValidate validated={ isValidated } id="searchImagesForm" onSubmit={ handleSubmit }>
                            <Row className="g-3">
                                <Form.Text className='text-center'>
                                    Add Translation
                                </Form.Text>
                                <Form.Group
                                    as={ Col }
                                    key='dateFrom'
                                    controlId='select-dateFrom'
                                    className='gy-0'
                                >
                                    <Form.Label className='w-100 text-center'>
                                        Add Translation
                                    </Form.Label>
                                    <Form.Control type="date" />
                                </Form.Group>
                                <Form.Group
                                    as={ Col }
                                    key='dateUntil'
                                    controlId='select-dateUntil'
                                    className='gy-0'
                                >
                                    <Form.Label className='w-100 text-center'>
                                        Add Translation
                                    </Form.Label>
                                    <Form.Control type="date" />
                                </Form.Group>
                            </Row>
                            <Row className='g-3 mt-2'>
                                <Col>
                                    <Form.Text>Add Translation</Form.Text>
                                    {
                                        imagePhotographyTypes.map(( data, index ) => (
                                            <Form.Group className='form-check'
                                                key={ `inputPhotographyType_${ index }` }
                                                controlId={ `select-inputPhotographyType_${ index }` }
                                            >
                                                <Form.Check id={ `inputPhotographyType_${ index }` } />
                                                <Form.Label className='form-check-label'>
                                                    { renderImagePhotographyType(data) }
                                                </Form.Label>
                                            </Form.Group>
                                        ))
                                    }
                                </Col>
                                <Col>
                                    <Form.Text>Add Translation</Form.Text>
                                    {
                                        imageDisplayTypes.map(( data, index ) => (
                                            <Form.Group 
                                                className='form-check'
                                                key={ `inputDisplayType_${ index }` }
                                                controlId={ `select-inputDisplayType_${ index }` }
                                            >
                                                <Form.Check id={ `inputDisplayType_${ index }` } />
                                                <Form.Label className='form-check-label'>
                                                    { data === 'horizontal' ? 'Add Translation' : 'Add Translation' }
                                                </Form.Label>
                                            </Form.Group>
                                        ))
                                    }
                                </Col>
                            </Row>
                            <Row className='g-3 my-3'>
                                <Form.Group 
                                    key='sortByType' 
                                    controlId='select-sortByType'
                                >
                                    <Form.Label className='form-check-label'>
                                        Add Translation
                                    </Form.Label>
                                    <Form.Select>
                                        {
                                            sortBy_TypesArr.map(( data ) => (
                                                <option key={ data } value={ data }>
                                                    { renderSortByType(data) }
                                                </option>
                                            ))
                                        }
                                    </Form.Select>
                                </Form.Group>
                            </Row>
                            <Row className='text-center'>
                                <Button variant="primary" type="button" className='me-2' disabled={ !isValidated } onClick={ () => closeSearchImagesForm() }>
                                    Add Translation
                                </Button>
                                <Button variant="warning" type="button" disabled={ resetButtonIsDisabled } onClick={ () => searchImagesFormReset() }>
                                    Add Translation
                                </Button>
                            </Row>
                        </Form>
                    </div>
                </Offcanvas.Body>
            </Offcanvas>
        </>
    );
}