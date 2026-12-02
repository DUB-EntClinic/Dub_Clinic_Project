export function sanitizeJpeg(jpeg, input) {
    const image = jpeg.decode(input, { useTArray: true, tolerantDecoding: false,
        maxResolutionInMP: 3, maxMemoryUsageInMB: 64 });
    if (!image.width || !image.height || image.width > 1600 || image.height > 1600) throw Error('Invalid dimensions');
    // Encode pixels only: discard EXIF, comments, original filenames and trailing payloads.
    return jpeg.encode({ width: image.width, height: image.height, data: image.data }, 80).data;
}
