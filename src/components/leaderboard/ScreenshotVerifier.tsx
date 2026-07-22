import { useCallback, useRef, useState } from 'react';
import { Camera, CheckCircle2, AlertTriangle, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  verifyAndStoreScreenshot,
  ScreenshotDuplicateError,
} from '@/services/screenshotService';
import { getLocalDateString } from '@/lib/dates';
import { cn } from '@/lib/utils';

export interface ScreenshotVerifierProps {
  taskId: string | null;
  date?: string;
  xpClaimed?: number;
  onVerified: (hash: string) => void;
  onError?: (message: string) => void;
  onCancel?: () => void;
  className?: string;
  /** Compact mode for inline task rows. */
  compact?: boolean;
}

type Status = 'idle' | 'hashing' | 'success' | 'duplicate' | 'error';

/**
 * Upload + SHA-256 verification UI.
 * Prevents duplicate XP claims by rejecting identical screenshot hashes.
 */
export function ScreenshotVerifier({
  taskId,
  date = getLocalDateString(),
  xpClaimed = 0,
  onVerified,
  onError,
  onCancel,
  className,
  compact = false,
}: ScreenshotVerifierProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus('idle');
    setMessage(null);
    setFileName(null);
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        setStatus('error');
        setMessage('Please select an image file.');
        onError?.('Please select an image file.');
        return;
      }

      // Soft size cap — 8 MB
      if (file.size > 8 * 1024 * 1024) {
        setStatus('error');
        setMessage('Image must be under 8 MB.');
        onError?.('Image must be under 8 MB.');
        return;
      }

      setFileName(file.name);
      setStatus('hashing');
      setMessage('Computing secure hash…');

      try {
        const result = await verifyAndStoreScreenshot({
          file,
          taskId,
          date,
          xpClaimed,
        });
        setStatus('success');
        setMessage('Screenshot verified. XP claim allowed.');
        onVerified(result.hash);
      } catch (err) {
        if (err instanceof ScreenshotDuplicateError) {
          setStatus('duplicate');
          setMessage(
            `Duplicate screenshot detected (used on ${err.existing.date}). XP claim blocked.`
          );
          onError?.(
            `Duplicate screenshot — already used on ${err.existing.date}.`
          );
        } else {
          setStatus('error');
          const text = err instanceof Error ? err.message : 'Verification failed';
          setMessage(text);
          onError?.(text);
        }
      }
    },
    [taskId, date, xpClaimed, onVerified, onError]
  );

  return (
    <div
      className={cn(
        'rounded-xl border border-gray-700 bg-gray-800/60 p-4 space-y-3',
        compact && 'p-3',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-blue-400 shrink-0" />
          <div>
            <p className="text-sm font-medium text-gray-200">Screenshot verification</p>
            {!compact && (
              <p className="text-xs text-gray-500 mt-0.5">
                Optional proof of work. Hashes stay on-device (IndexedDB).
              </p>
            )}
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded hover:bg-white/5 text-gray-500 hover:text-gray-300"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={status === 'hashing' || status === 'success'}
          onClick={() => inputRef.current?.click()}
        >
          {status === 'hashing' ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              Verifying…
            </>
          ) : (
            <>
              <Camera className="w-3.5 h-3.5 mr-1.5" />
              Upload screenshot
            </>
          )}
        </Button>

        {status !== 'idle' && status !== 'success' && (
          <Button size="sm" variant="ghost" onClick={reset}>
            Reset
          </Button>
        )}
      </div>

      {fileName && (
        <p className="text-xs text-gray-500 truncate">File: {fileName}</p>
      )}

      {message && (
        <div
          className={cn(
            'flex items-start gap-2 text-xs rounded-lg px-3 py-2',
            status === 'success' && 'bg-green-500/10 text-green-300',
            status === 'duplicate' && 'bg-red-500/10 text-red-300',
            status === 'error' && 'bg-red-500/10 text-red-300',
            status === 'hashing' && 'bg-blue-500/10 text-blue-300'
          )}
        >
          {status === 'success' && <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0" />}
          {(status === 'duplicate' || status === 'error') && (
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
          )}
          {status === 'hashing' && (
            <Loader2 className="w-3.5 h-3.5 mt-0.5 shrink-0 animate-spin" />
          )}
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
