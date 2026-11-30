import type { ResizeOptions, SharpOptions } from 'sharp';

import { Image_display_types, Image_photography_types } from './global';

export interface IImageCompressionJobData {
    imageData: IImageCompressionJobCompletedData;
    originalImagePath: string; 
    outputImagePath: string;
    resizeOptions: {
        widthOrOptions: number;
        height: number | null; 
        options?: ResizeOptions;
    },
    options?: SharpOptions
}

export interface IImageCompressionJobCompletedData {
    activeClientId: number;
    outputTempFilePath: string;
    updateImageData: IJobUpdateImageData;
}

export interface IJobUpdateImageData {
    name: string;
    dirPath: string;
    originalName: string;
    originalDirPath: string;
    originalSize: number;
    photographyType: Image_photography_types;
    displayType: Image_display_types;
    description?: string;
}

export interface IFailedJobData extends Pick<IJobUpdateImageData, 'dirPath' | 'name' | 'originalDirPath' | 'originalName'>, Pick<IImageCompressionJobCompletedData, 'activeClientId'> { }