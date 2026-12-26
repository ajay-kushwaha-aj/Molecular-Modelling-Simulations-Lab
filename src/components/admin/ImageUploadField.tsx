import React, { useState } from 'react';
import { Image as ImageIcon, Upload } from 'lucide-react';
import { resolveMediaUrl, uploadMediaAdmin } from '../../lib/cmsApi';
import { compressImageIfNeeded } from '../../utils/imageCompress';
import { validatePostCompressionFile, validatePreUploadFile } from '../../utils/uploadValidation';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (nextUrl: string) => void;
  onNotify?: (msg: string, variant?: 'success' | 'error') => void;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  folder,
  onChange,
  onNotify,
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    const preCheck = validatePreUploadFile(rawFile, { allowPdf: true });
    if (!preCheck.ok) {
      onNotify?.(preCheck.error || 'Unsupported file.', 'error');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const fileToUpload = await compressImageIfNeeded(rawFile);
      const postCheck = validatePostCompressionFile(fileToUpload);
      if (!postCheck.ok) {
        onNotify?.(postCheck.error || 'File exceeds size limit.', 'error');
        return;
      }
      const res = await uploadMediaAdmin(fileToUpload, folder, label, '');
      const url = String(res.item.public_url || '');
      onChange(url);
      onNotify?.(`Uploaded "${fileToUpload.name}".`, 'success');
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-[12px] font-medium capitalize text-[var(--admin-text-secondary)]">
        {label}
      </label>

      <label className="group flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[var(--admin-border-strong)] bg-[var(--admin-tinted)]/40 p-3.5 transition-colors hover:border-[var(--admin-secondary)] hover:bg-[var(--admin-hover)]">
        {value && !value.endsWith('.pdf') ? (
          <img
            src={resolveMediaUrl(value)}
            alt={label}
            className="h-14 w-14 shrink-0 rounded-xl border border-[var(--admin-border)] object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[var(--admin-border)] bg-[var(--admin-surface)] text-[var(--admin-text-muted)]">
            <ImageIcon className="h-5 w-5" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--admin-primary)]">
            <Upload className="h-3.5 w-3.5 shrink-0" />
            <span>{uploading ? 'Compressing & uploading…' : 'Click to upload photo or file'}</span>
          </div>
          <p className="mt-0.5 font-mono text-[10.5px] text-[var(--admin-text-muted)]">
            JPG, PNG, WebP (≤600 KB) or PDF (≤5 MB) · Auto-compressed
          </p>
        </div>

        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={handleFile}
          disabled={uploading}
          className="sr-only"
        />
      </label>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Or paste an existing media URL..."
        className="w-full rounded-[10px] border border-[var(--admin-border)] bg-[var(--admin-input)] px-3 py-2 text-[13px] text-[var(--admin-text)] placeholder:text-[var(--admin-text-muted)] focus:border-[var(--admin-secondary)] focus:outline-none"
      />
    </div>
  );
};
