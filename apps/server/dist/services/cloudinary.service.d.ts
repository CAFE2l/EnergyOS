interface UploadResult {
    publicId: string;
    secureUrl: string;
    width: number;
    height: number;
    format: string;
}
export declare function uploadAvatar(userId: string, fileBuffer: Buffer, mimeType: string): Promise<UploadResult>;
export declare function deleteAvatar(publicIdOrUrl: string): Promise<void>;
export declare function extractPublicIdFromUrl(url: string): string | null;
export {};
