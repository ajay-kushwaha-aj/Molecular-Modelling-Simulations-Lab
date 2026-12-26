export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ALLOWED_PDF_MIMES = ['application/pdf'] as const;

export const ALLOWED_IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp'] as const;
export const ALLOWED_PDF_EXTS = ['pdf'] as const;

export const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB pre-compression safety cap
export const MAX_UPLOAD_IMAGE_BYTES = 600 * 1024; // 600 KB post-compression cap (matches Worker)
export const MAX_UPLOAD_PDF_BYTES = 5 * 1024 * 1024; // 5 MB cap (matches Worker)
export const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB cap for publication CSV import

export interface UploadValidationResult {
  ok: boolean;
  error?: string;
}

function getExtension(filename: string): string {
  const parts = filename.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : '';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validatePreUploadFile(
  file: File,
  options: { allowPdf?: boolean } = { allowPdf: true }
): UploadValidationResult {
  const ext = getExtension(file.name);
  const mime = file.type;
  const allowPdf = options.allowPdf !== false;

  if (file.size <= 0) {
    return { ok: false, error: 'Selected file is empty.' };
  }

  const isSvg = mime === 'image/svg+xml' || ext === 'svg';
  if (isSvg) {
    return {
      ok: false,
      error: 'SVG files are not allowed for security reasons. Please upload JPG, PNG, or WebP.',
    };
  }

  const isAllowedImage =
    (ALLOWED_IMAGE_MIMES as readonly string[]).includes(mime) &&
    (ALLOWED_IMAGE_EXTS as readonly string[]).includes(ext);
  const isAllowedPdf =
    allowPdf &&
    (ALLOWED_PDF_MIMES as readonly string[]).includes(mime) &&
    (ALLOWED_PDF_EXTS as readonly string[]).includes(ext);

  if (!isAllowedImage && !isAllowedPdf) {
    return {
      ok: false,
      error: allowPdf
        ? `Unsupported file type (${ext || mime || 'unknown'}). Allowed: JPG, PNG, WebP, or PDF.`
        : `Unsupported image type (${ext || mime || 'unknown'}). Allowed: JPG, PNG, or WebP.`,
    };
  }

  if (isAllowedImage && file.size > MAX_RAW_IMAGE_BYTES) {
    return {
      ok: false,
      error: `Image is too large (${formatFileSize(file.size)}). Maximum allowed before compression is 10 MB.`,
    };
  }

  if (isAllowedPdf && file.size > MAX_UPLOAD_PDF_BYTES) {
    return {
      ok: false,
      error: `PDF is too large (${formatFileSize(file.size)}). Maximum allowed size is 5 MB.`,
    };
  }

  return { ok: true };
}

export function validatePostCompressionFile(file: File): UploadValidationResult {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_UPLOAD_PDF_BYTES) {
      return {
        ok: false,
        error: `PDF is too large (${formatFileSize(file.size)}). Maximum allowed size is 5 MB.`,
      };
    }
    return { ok: true };
  }

  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    return {
      ok: false,
      error: `Image is still ${formatFileSize(file.size)} after compression (limit: 600 KB). Please resize or lower quality before uploading.`,
    };
  }

  return { ok: true };
}

export function validateCsvFile(file: File): UploadValidationResult {
  const ext = getExtension(file.name);
  if (file.size <= 0) {
    return { ok: false, error: 'CSV file is empty.' };
  }
  if (ext !== 'csv' && file.type !== 'text/csv' && file.type !== 'application/vnd.ms-excel') {
    return { ok: false, error: 'Please select a valid .csv file.' };
  }
  if (file.size > MAX_CSV_BYTES) {
    return {
      ok: false,
      error: `CSV file is too large (${formatFileSize(file.size)}). Maximum allowed is 2 MB.`,
    };
  }
  return { ok: true };
}
