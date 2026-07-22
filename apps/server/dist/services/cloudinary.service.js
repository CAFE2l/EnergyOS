import { Readable } from 'stream';
import cloudinary from '../config/cloudinary.js';
function bufferToStream(buffer) {
    return Readable.from(buffer);
}
export async function uploadAvatar(userId, fileBuffer, mimeType) {
    const format = mimeType.split('/')[1] || 'jpg';
    const folder = 'energyos/avatars';
    const publicId = `${userId}_${Date.now()}`;
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream({
            folder,
            public_id: publicId,
            resource_type: 'image',
            transformation: [
                {
                    width: 512,
                    height: 512,
                    crop: 'fill',
                    gravity: 'face',
                    quality: 'auto',
                    format,
                },
            ],
        }, (error, result) => {
            if (error || !result) {
                reject(error || new Error('Upload failed'));
                return;
            }
            resolve({
                publicId: result.public_id,
                secureUrl: result.secure_url,
                width: result.width,
                height: result.height,
                format: result.format,
            });
        });
        bufferToStream(fileBuffer).pipe(uploadStream);
    });
}
export async function deleteAvatar(publicIdOrUrl) {
    let publicId = publicIdOrUrl;
    // If it's a URL, extract the public ID
    if (publicIdOrUrl.startsWith('http')) {
        const parts = publicIdOrUrl.split('/');
        const uploadIndex = parts.indexOf('upload');
        if (uploadIndex !== -1) {
            publicId = parts
                .slice(uploadIndex + 1)
                .join('/')
                .replace(/\.[^.]+$/, ''); // remove extension
        }
    }
    await cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
    });
}
export function extractPublicIdFromUrl(url) {
    if (!url.startsWith('http'))
        return null;
    try {
        const parts = url.split('/');
        const uploadIndex = parts.indexOf('upload');
        if (uploadIndex === -1)
            return null;
        return parts
            .slice(uploadIndex + 1)
            .join('/')
            .replace(/\.[^.]+$/, '');
    }
    catch {
        return null;
    }
}
//# sourceMappingURL=cloudinary.service.js.map