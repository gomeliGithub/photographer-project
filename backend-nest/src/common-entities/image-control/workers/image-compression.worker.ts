import sharp from "sharp";
import type { SandboxedJob } from "bullmq";

import type { IImageCompressionJobCompletedData, IImageCompressionJobData } from '@photographer-project/types';

/**
    * Compressing image and write it to file system.
    * 
    * @param   jobData Current BullMQ job data.
    * 
    * @returns Compressed image data with activeClientId.
*/
export default async function imageCompression (jobData: SandboxedJob<IImageCompressionJobData>): Promise<IImageCompressionJobCompletedData> {
    const { imageData, originalImagePath, options, resizeOptions, outputImagePath } = jobData.data;

    await sharp(originalImagePath, options).webp({
        quality: 100,
        lossless: true
    }).resize(resizeOptions.widthOrOptions, resizeOptions.height, resizeOptions.options).toFile(outputImagePath);

    return imageData;
}