import { createSlice } from "@reduxjs/toolkit";
import type { Draft, PayloadAction } from "@reduxjs/toolkit";

import type { 
    IAdminPanelState, TCompressedImagesExternalDataProp, TCompressedImagesProp, TSearchImagesFormFields, TSearchImagesFormFieldsPropTEST, 
    TSearchImagesFormFieldsTEST 
} from "@photographer-project/types";

const initialState: IAdminPanelState = {
    searchImagesForm: {
        isShow: false,
        fieldsData: {
            dateFrom: null,
            dateUntil: null,
            photographyTypes: [],
            displayTypes: [],
            sortBy: 'uploadDate'
        },
        fieldsDataTEST: {
            dateFrom: { value: null, prevValue: null, validated: false },
            dateUntil: { value: null, prevValue: null, validated: false },
            photographyTypes: { value: null, prevValue: null, validated: false },
            displayTypes: { value: null, prevValue: null, validated: false },
            sortBy: { value: null, prevValue: null, validated: false }
        },
        prevPhotographyTypesNotChange: false,
        prevDisplayTypesNotChange: false
    },
    compressedImages: {
        list: [],
        listCount: 0,
        additionalIsExists: false
    },
    compressedImagesExternalData: {
        containersAnimationCurrent: [],
        dataContainersAnimationCurrent: [],
        containersDeleteStatus: [],
        thumbnailUrls: [],
        containerAnimationIsDone: false,
        buttonsIsHidden: false,
        dataIsLoaded: false,
        changeImageDataFormSubmitButtonsHiddenStatus: []
    },
    resetButtonIsDisabled: false
}

export const adminPanelSlice = createSlice({
    name: 'adminPanel',
    initialState,
    selectors: {
        isShow: state => state.searchImagesForm.isShow,
        fieldsData: state => state.searchImagesForm.fieldsData,
        fieldsDataTEST: state => state.searchImagesForm.fieldsDataTEST,
        prevPhotographyTypesNotChange: state => state.searchImagesForm.prevPhotographyTypesNotChange,
        prevDisplayTypesNotChange: state => state.searchImagesForm.prevDisplayTypesNotChange,
        compressedImages: ( state, propName: keyof TCompressedImagesProp ) => state.compressedImages[propName],
        compressedImagesExternalData: ( state, propName: keyof TCompressedImagesExternalDataProp ) => state.compressedImagesExternalData[propName],
        resetButtonIsDisabled: state => state.resetButtonIsDisabled
    },
    reducers: {
        open: state => {
            state.searchImagesForm.isShow = true;
        },
        close: state => {
            state.searchImagesForm.isShow = false;
        },
        fieldsData: <K extends keyof TSearchImagesFormFields>( state: Draft<IAdminPanelState>, action: PayloadAction<{ fieldName: K, fieldValue: TSearchImagesFormFields[K] }> ) => {
            const { fieldName, fieldValue } = action.payload;
            state.searchImagesForm.fieldsData[fieldName] = fieldValue;
        },
        fieldsDataTEST: <F extends keyof TSearchImagesFormFieldsTEST, P extends keyof TSearchImagesFormFieldsPropTEST>( state: Draft<IAdminPanelState>, action: PayloadAction<{ 
            fieldName: F, propName: P, propValue: TSearchImagesFormFieldsTEST[F][P]
        }> ) => {
            const { fieldName, propName, propValue } = action.payload;
            state.searchImagesForm.fieldsDataTEST[fieldName][propName] = propValue;
        },
        prevPhotographyTypesNotChange: ( state, action: PayloadAction<{ newValue: boolean }> ) => {
            const { newValue } = action.payload;
            state.searchImagesForm.prevPhotographyTypesNotChange = newValue;
        },
        prevDisplayTypesNotChange: ( state, action: PayloadAction<{ newValue: boolean }> ) => {
            const { newValue } = action.payload;
            state.searchImagesForm.prevDisplayTypesNotChange = newValue;
        },
        compressedImages: <P extends keyof TCompressedImagesProp>( state: Draft<IAdminPanelState>, action: PayloadAction<{ propName: P, propValue: TCompressedImagesProp[P], push: boolean }> ) => {
            const { propName, propValue, push } = action.payload;
            if ( !push ) state.compressedImages[propName] = propValue;
            else if ( Array.isArray(state.compressedImages[propName]) && Array.isArray(propValue) ) { 
                ( state.compressedImages[propName] as unknown[] ).push(...propValue);
            }
        },
        compressedImagesExternalData: <P extends keyof TCompressedImagesExternalDataProp>( state: Draft<IAdminPanelState>, action: PayloadAction<{ propName: P, propValue: TCompressedImagesExternalDataProp[P], push: boolean }> ) => {
            const { propName, propValue, push } = action.payload;

            if ( !push ) state.compressedImagesExternalData[propName] = propValue;
            else if ( Array.isArray(state.compressedImagesExternalData[propName]) && Array.isArray(propValue) ) {
                ( state.compressedImagesExternalData[propName] as unknown[] ).push(...propValue);
            }
        },
        resetButtonIsDisabled: ( state, action: PayloadAction<{ newValue: boolean }> ) => {
            const { newValue } = action.payload;
            state.resetButtonIsDisabled = newValue;
        }
    }
});

export default adminPanelSlice.reducer;