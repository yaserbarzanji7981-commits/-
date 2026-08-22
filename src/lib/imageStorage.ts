import { db } from '../db/db';

export interface ImageBlobRecord {
  id: string;
  blob: Blob;
  createdAt: string;
}

// In-memory cache for ObjectURLs to prevent creating duplicate object URLs for the same id
const objectUrlCache = new Map<string, string>();

/**
 * Save an image File or Blob into IndexedDB and return its unique ID
 */
export async function saveImageBlob(fileOrBlob: File | Blob): Promise<string> {
  const id = `img_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  const record: ImageBlobRecord = {
    id,
    blob: fileOrBlob,
    createdAt: new Date().toISOString(),
  };

  await db.table('imageBlobs').put(record);
  return id;
}

/**
 * Retrieve an object URL for a given image blob ID from IndexedDB
 */
export async function getImageObjectUrl(id: string): Promise<string | null> {
  if (!id) return null;
  if (id.startsWith('http://') || id.startsWith('https://') || id.startsWith('data:')) {
    return id; // already a valid web URL or data URL
  }

  if (objectUrlCache.has(id)) {
    return objectUrlCache.get(id)!;
  }

  try {
    const record = await db.table('imageBlobs').get(id);
    if (!record || !record.blob) return null;

    const url = URL.createObjectURL(record.blob);
    objectUrlCache.set(id, url);
    return url;
  } catch (err) {
    console.error('Failed to load image blob from IndexedDB:', err);
    return null;
  }
}

/**
 * Delete image blob from IndexedDB and revoke ObjectURL
 */
export async function deleteImageBlob(id: string): Promise<void> {
  if (!id || id.startsWith('http')) return;
  if (objectUrlCache.has(id)) {
    URL.revokeObjectURL(objectUrlCache.get(id)!);
    objectUrlCache.delete(id);
  }
  await db.table('imageBlobs').delete(id);
}

/**
 * Convert base64 dataUrl to Blob
 */
export function dataURLToBlob(dataURL: string): Blob {
  const parts = dataURL.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new Blob([uInt8Array], { type: contentType });
}
