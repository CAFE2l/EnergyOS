const CLOUDINARY_CLOUD_NAME = 'dch7w7ncj';
const UPLOAD_PRESET = 'energyos_uploads';
const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  format: string;
}

export class UploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UploadError';
  }
}

export function validateAvatarFile(file: File): void {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    throw new UploadError('Only JPG, PNG, and WebP images are allowed.');
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new UploadError('File must be smaller than 5MB.');
  }
}

export async function uploadToCloudinary(file: File): Promise<CloudinaryUploadResult> {
  validateAvatarFile(file);

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'energyos/avatars');

  const response = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    const message = error?.error?.message || `Upload failed (HTTP ${response.status})`;
    throw new UploadError(message);
  }

  return response.json();
}
