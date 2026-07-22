import { useState, useRef, useCallback } from 'react';
import { Upload, X, Camera } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProfileAvatar } from './ProfileAvatar';
import { uploadToCloudinary, UploadError } from '@/services/cloudinary';

interface AvatarUploaderProps {
  currentUrl: string | null;
  username: string;
  onUploaded: (url: string) => Promise<void>;
  onDeleted: () => Promise<void>;
}

export function AvatarUploader({
  currentUrl,
  username,
  onUploaded,
  onDeleted,
}: AvatarUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    setError(null);

    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];
    if (!ALLOWED.includes(file.type)) {
      setError('Only JPG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File must be smaller than 5MB.');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError(null);
    try {
      const result = await uploadToCloudinary(selectedFile);
      await onUploaded(result.secure_url);
      setPreview(null);
      setSelectedFile(null);
    } catch (err) {
      const message =
        err instanceof UploadError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Upload failed';
      setError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleCancel = () => {
    setPreview(null);
    setSelectedFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleRemove = async () => {
    setUploading(true);
    setError(null);
    try {
      await onDeleted();
      handleCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setUploading(false);
    }
  };

  const displayUrl = preview || currentUrl;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-6">
        <ProfileAvatar
          url={displayUrl}
          username={username}
          size="lg"
          className={cn(
            dragActive && 'ring-blue-500 ring-offset-2 ring-offset-gray-900'
          )}
        />

        <div className="space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-300 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              Choose photo
            </button>

            {currentUrl && !selectedFile && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 rounded-lg transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                Remove
              </button>
            )}
          </div>

          <p className="text-xs text-gray-500">JPG, PNG or WebP. Max 5MB.</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleChange}
        className="hidden"
      />

      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          'border-2 border-dashed rounded-xl p-6 text-center transition-colors',
          dragActive
            ? 'border-blue-500 bg-blue-500/5'
            : 'border-gray-800 hover:border-gray-700'
        )}
      >
        <Upload className="w-8 h-8 mx-auto mb-2 text-gray-600" />
        <p className="text-sm text-gray-500">
          Drag and drop an image here, or{' '}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="text-blue-400 hover:text-blue-300"
          >
            browse
          </button>
        </p>
      </div>

      {selectedFile && (
        <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-800">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={preview!}
              alt="Preview"
              className="w-10 h-10 rounded-full object-cover"
            />
            <div className="min-w-0">
              <p className="text-sm text-gray-300 truncate">
                {selectedFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {(selectedFile.size / 1024).toFixed(0)} KB
              </p>
            </div>
          </div>
          <div className="flex gap-2 ml-4">
            <button
              type="button"
              onClick={handleCancel}
              disabled={uploading}
              className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUpload}
              disabled={uploading}
              className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
