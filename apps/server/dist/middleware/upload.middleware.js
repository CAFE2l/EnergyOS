import multer from 'multer';
import { AppError } from '../lib/errors.js';
const ALLOWED_MIME_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const storage = multer.memoryStorage();
export const uploadAvatar = multer({
    storage,
    limits: {
        fileSize: MAX_FILE_SIZE,
    },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
            cb(new AppError('Invalid file type. Only JPG, PNG, and WebP images are allowed.', 400));
            return;
        }
        cb(null, true);
    },
});
//# sourceMappingURL=upload.middleware.js.map