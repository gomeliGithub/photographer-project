import { createAppAsyncThunk } from "@/app/redux/store";
import { adminPanelSlice } from "@/app/redux/slices/adminPanelSlice";
import { modalSlice } from "@/app/redux/slices/modalSlice";

import type { ICompressedImageWithoutRelationFields, IFetchCompressedImagesThunkArgs, IFullCompressedImageData } from "@photographer-project/types";

import { environment } from "@/app/environment";

export const fetchCompressedImages = createAppAsyncThunk<void, IFetchCompressedImagesThunkArgs>(
    'adminPanel/fetchCompressedImages',
    async ( args, { getState, dispatch } ) => {
        const state = getState();
        const prevPhotographyTypesNotChange: boolean = state.adminPanel.searchImagesForm.prevPhotographyTypesNotChange;
        const prevDisplayTypesNotChange: boolean = state.adminPanel.searchImagesForm.prevDisplayTypesNotChange;
        const additionalImagesIsExists: boolean = state.adminPanel.compressedImages.additionalIsExists;
        const currentCompressedImagesList: ICompressedImageWithoutRelationFields[] = state.adminPanel.compressedImages.list;
        const containersAnimationCurrent: string[] = state.adminPanel.compressedImagesExternalData.containersAnimationCurrent;
        const containersDeleteStatus: boolean[] = state.adminPanel.compressedImagesExternalData.containersDeleteStatus;
        const dataContainersAnimationCurrent: string[] = state.adminPanel.compressedImagesExternalData.dataContainersAnimationCurrent;
        const thumbnailUrls: string[] = state.adminPanel.compressedImagesExternalData.thumbnailUrls;
        const changeImageDataFormSubmitButtonsHiddenStatus: boolean[] = state.adminPanel.compressedImagesExternalData.changeImageDataFormSubmitButtonsHiddenStatus;

        const { queryParams, isSearch, reversePush, getFirst } = args;

        try {
            const res: Response = await fetch(`${ environment.apiServerURL }/admin-panel/getFullCompressedImagesList?${ queryParams.toString() }`, {
                method: 'GET',
                headers: { 'Accept': 'application/json' }
            });

            if ( res.status === 200 ) {
                dispatch(adminPanelSlice.actions.resetButtonIsDisabled({ newValue: false }));

                const imageData: IFullCompressedImageData = await res.json();

                if ( ( isSearch && ( !prevPhotographyTypesNotChange || !prevDisplayTypesNotChange ) ) || !additionalImagesIsExists ) {
                    dispatch(adminPanelSlice.actions.compressedImages({ propName: 'list', propValue: imageData.imagesList, push: false }));

                    if ( currentCompressedImagesList.length > 0 ) {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'thumbnailUrls', propValue: [], push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersAnimationCurrent', propValue: [], push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: [], push: false }));

                        // await loadAndShowImageThumbnailRecursive(currentCompressedImagesList, 0);
                    } else changeDocumentBodyUserInteractions();

                    currentCompressedImagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersAnimationCurrent', propValue: [ 'leave' ], push: true }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: [ false ], push: true }));
                    });

                    dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containerAnimationIsDone', propValue: false, push: false }));

                    currentCompressedImagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'changeImageDataFormSubmitButtonsHiddenStatus', propValue: [ true ], push: true }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'dataContainersAnimationCurrent', propValue: [ 'static' ], push: true }));
                    });
                } else {
                    dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'buttonsIsHidden', propValue: true, push: false }));

                    if ( !reversePush ) dispatch(adminPanelSlice.actions.compressedImages({ propName: 'list', propValue: imageData.imagesList, push: true }));
                    else dispatch(adminPanelSlice.actions.compressedImages({ propName: 'list', propValue: imageData.imagesList.concat(currentCompressedImagesList), push: false }));
                    
                    const paramsImagesExistsCount: number = parseInt(queryParams.get('imagesExistsCount')!, 10);
                    const newFullCompressedImagesList: ICompressedImageWithoutRelationFields[] = currentCompressedImagesList.slice(paramsImagesExistsCount);

                    if ( !reversePush ) newFullCompressedImagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersAnimationCurrent', propValue: [ 'leave' ], push: true }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: [ false ], push: false }));
                    });
                    else newFullCompressedImagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersAnimationCurrent', propValue: [ 'leave' ].concat(containersAnimationCurrent), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: [ false ].concat(containersDeleteStatus), push: false }));
                    });

                    dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containerAnimationIsDone', propValue: false, push: false }));

                    // if ( !getFirst ) await loadAndShowImageThumbnailRecursive(newFullCompressedImagesList, 0);

                    if ( !reversePush ) imageData.imagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'changeImageDataFormSubmitButtonsHiddenStatus', propValue: [ true ], push: true }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'dataContainersAnimationCurrent', propValue: [ 'static' ], push: true }));
                    });
                    else imageData.imagesList.forEach(() => {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'changeImageDataFormSubmitButtonsHiddenStatus', propValue: [ true ].concat(changeImageDataFormSubmitButtonsHiddenStatus), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'dataContainersAnimationCurrent', propValue: [ 'static' ].concat(dataContainersAnimationCurrent), push: false }));
                    });

                    if ( getFirst ) {
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: [ true ], push: true }));

                        dispatch(adminPanelSlice.actions.compressedImages({ propName: 'list', propValue: currentCompressedImagesList.slice(0, -1), push: false }));

                        // await loadAndShowImageThumbnail(true, imageData.imagesList[0].originalName, currentCompressedImagesList, 0, true);
                        
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'thumbnailUrls', propValue: thumbnailUrls.slice(0, -1), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersAnimationCurrent', propValue: containersAnimationCurrent.slice(0, -1), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'changeImageDataFormSubmitButtonsHiddenStatus', propValue: changeImageDataFormSubmitButtonsHiddenStatus.slice(0, -1), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'dataContainersAnimationCurrent', propValue: dataContainersAnimationCurrent.slice(0, -1), push: false }));
                        dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'containersDeleteStatus', propValue: containersDeleteStatus.slice(0, -1), push: false }));
                    }
                }

                dispatch(adminPanelSlice.actions.compressedImages({ propName: 'listCount', propValue: imageData.count, push: false }));
                dispatch(adminPanelSlice.actions.compressedImages({ propName: 'additionalIsExists', propValue: imageData.additionalImagesIsExists, push: false }));

                dispatch(adminPanelSlice.actions.compressedImagesExternalData({ propName: 'dataIsLoaded', propValue: true, push: false }));
            } else dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
        } catch {
            dispatch(modalSlice.actions.open({ props: { title: 'Add Translation', type: 'error' } }));
        }
    }
);

function changeDocumentBodyUserInteractions (): void {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    const documentBody: HTMLElement | undefined = document?.body as HTMLElement | undefined;
    if ( documentBody ) {
        if ( documentBody.classList.contains('pe-none') ) documentBody.classList.remove('pe-none');
        else documentBody.classList.add('pe-none');
    }
}