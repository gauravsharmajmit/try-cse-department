import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const STORAGE_BUCKET = 'department-gallery';

function cleanEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  let trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function normalizeSupabaseUrl(value: string): string {
  const cleaned = cleanEnvValue(value).replace(/\/+$/, '');
  const accidentallyConcatenated = cleaned.match(
    /^(https:\/\/[a-z0-9-]+\.supabase\.co)sb_publishable_[a-z0-9_-]+$/i,
  );
  if (accidentallyConcatenated) {
    return accidentallyConcatenated[1];
  }
  return cleaned;
}

const rawUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const rawKey =
  cleanEnvValue(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  cleanEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const CONFIGURED_HOD_EMAIL = cleanEnvValue(import.meta.env.VITE_HOD_EMAIL).toLowerCase();

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getSupabaseConfigIssue(url: string, key: string): string | null {
  if (!url) {
    return 'VITE_SUPABASE_URL is not set in the current environment.';
  }
  if (url.includes('YOUR_PROJECT_ID')) {
    return 'VITE_SUPABASE_URL still contains the placeholder value.';
  }
  if (!isValidHttpUrl(url)) {
    return 'VITE_SUPABASE_URL must be a valid https:// Supabase project URL.';
  }

  try {
    const parsed = new URL(url);
    if (
      parsed.hostname.includes('supabase.co') &&
      !parsed.hostname.endsWith('.supabase.co')
    ) {
      return 'VITE_SUPABASE_URL appears to have extra characters pasted after ".supabase.co". Set it to only https://<your-project-ref>.supabase.co.';
    }
    if (parsed.pathname && parsed.pathname !== '/') {
      return 'VITE_SUPABASE_URL should only contain your project origin (https://<your-project-ref>.supabase.co) without extra path segments.';
    }
  } catch {
    return 'VITE_SUPABASE_URL must be a valid https:// Supabase project URL.';
  }

  if (!key) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY is not set in the current environment.';
  }
  if (key.includes('YOUR_SUPABASE_')) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY still contains the placeholder value.';
  }
  if (key.startsWith('sb_secret_')) {
    return 'Do not use a Supabase secret key in the frontend. Replace VITE_SUPABASE_PUBLISHABLE_KEY with your publishable (sb_publishable_...) key.';
  }

  return null;
}

export const supabaseConfigIssue: string | null = getSupabaseConfigIssue(rawUrl, rawKey);

export const isSupabaseConfigured = supabaseConfigIssue === null;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const EXTENSION_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please select a JPEG, PNG, or WebP image file.';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Image file size must be 5 MB or smaller.';
  }
  return null;
}

export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function uploadDepartmentImage(
  file: File,
  folder: 'faculty' | 'gallery',
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY first.');
  }

  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const ext = EXTENSION_BY_TYPE[file.type] ?? 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const objectPath = `${folder}/${uniqueId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(objectPath, file, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Image upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}

function extractBucketObjectPath(publicUrl: string): string | null {
  try {
    const parsed = new URL(publicUrl);
    const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
    const idx = parsed.pathname.indexOf(marker);
    if (idx === -1) return null;
    const rawPath = parsed.pathname.slice(idx + marker.length);
    const decoded = decodeURIComponent(rawPath);
    if (!decoded || decoded.includes('..') || decoded.startsWith('/')) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function deleteDepartmentImage(publicUrl: string | null | undefined): Promise<void> {
  if (!supabase || !publicUrl) return;
  const objectPath = extractBucketObjectPath(publicUrl);
  if (!objectPath) return;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([objectPath]);
  if (error) {
    // Log silently without breaking record deletion if object was already removed
    console.warn('Could not remove storage file:', error.message);
  }
}

export function formatRecordDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
