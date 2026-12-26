import { PROJECT_MEDIA_BUCKET, RESUME_FILES_BUCKET, supabase } from './supabase';

export function extractStoragePathFromUrl(publicUrl: string, bucket: string): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

function buildSafeStoragePath(file: File, folder: string, fallbackExt: string): string {
  const ext = file.name.split('.').pop()?.toLowerCase() || fallbackExt;
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  return `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase}.${ext}`;
}

export async function uploadFileToBucket(
  file: File,
  bucket: typeof PROJECT_MEDIA_BUCKET | typeof RESUME_FILES_BUCKET,
  folder: string,
  fallbackExt: string,
): Promise<string> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const filePath = buildSafeStoragePath(file, folder, fallbackExt);
  const { error: uploadError } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (uploadError) {
    throw new Error(`Upload failed for "${file.name}": ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

export async function deleteBucketFilesByUrls(
  urls: string[],
  bucket: string = PROJECT_MEDIA_BUCKET,
): Promise<void> {
  if (!supabase || urls.length === 0) return;
  const paths = urls
    .map((u) => extractStoragePathFromUrl(u, bucket))
    .filter((p): p is string => Boolean(p));

  if (paths.length === 0) return;
  const { error } = await supabase.storage.from(bucket).remove(paths);
  if (error) {
    console.warn('Could not clean up storage files:', error.message);
  }
}
