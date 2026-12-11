export interface IFetchCompressedImagesThunkArgs {
    queryParams: URLSearchParams;
    isSearch: boolean;
    reversePush: boolean;
    getFirst: boolean;
}