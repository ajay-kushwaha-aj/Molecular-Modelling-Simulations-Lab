import React, { useState } from 'react';
import { Upload } from 'lucide-react';
import { resolveMediaUrl, uploadMediaAdmin } from '../../lib/cmsApi';
import { compressImageIfNeeded } from '../../utils/imageCompress';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  folder: string;
  onChange: (nextUrl: string) => void;
  onNotify?: (msg: string) => void;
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
    setUploading(true);
    try {
      const fileToUpload = await compressImageIfNeeded(rawFile);
      const res = await uploadMediaAdmin(fileToUpload, folder, label, '');
      const url = String(res.item.public_url || '');
      onChange(url);
      onNotify?.(`Uploaded "${fileToUpload.name}" to R2.`);
    } catch (err) {
      onNotify?.(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-mono text-[10.5px] uppercase text-[var(--text-muted)]">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste URL or upload directly to R2..."
          className="flex-1 min-w-[200px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 text-sm"
        />
        <label className="tactile-btn cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 py-2 font-mono text-xs font-semibold text-[var(--brand-primary)] hover:border-[var(--brand-secondary)]">
          <Upload className="h-3.5 w-3.5" />
          <span>{uploading ? 'Uploading…' : 'Upload'}</span>
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.svg,.pdf"
            onChange={handleFile}
            disabled={uploading}
            className="sr-only"
          />
        </label>
      </div>
      {value && !value.endsWith('.pdf') && (
        <img
          src={resolveMediaUrl(value)}
          alt={label}
          className="h-16 w-16 rounded-xl object-cover border border-[var(--border-subtle)]"
        />
      )}
    </div>
  );
};
