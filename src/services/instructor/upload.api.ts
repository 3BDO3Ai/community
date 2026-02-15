import { api } from '../api/auth.api';

function extractUrl(value: unknown): string | null {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object') return null;
  const v = value as { url?: unknown; path?: unknown; file?: unknown };
  if (typeof v.url === 'string') return v.url;
  if (typeof v.path === 'string') return v.path;
  if (typeof v.file === 'string') return v.file;
  return null;
}

function extractUrls(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(extractUrl).filter(Boolean) as string[];
  }
  const single = extractUrl(value);
  return single ? [single] : [];
}

// Upload a single image
export async function uploadImage(file: File, folder: string = 'general'): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await api.post('/instructor/upload/image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  const data = response.data;
  return (
    extractUrl(data?.data) ||
    extractUrl(data?.data?.url) ||
    extractUrl(data?.data?.path) ||
    extractUrl(data?.url) ||
    extractUrl(data?.imageUrl) ||
    extractUrl(data)
  ) as string;
}

// Upload multiple images
export async function uploadImages(files: File[], folder: string = 'general'): Promise<string[]> {
  const formData = new FormData();
  files.forEach((file) => {
    formData.append('files', file);
  });
  formData.append('folder', folder);

  const response = await api.post('/instructor/upload/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  const data = response.data;
  const candidates = [
    extractUrls(data?.data?.urls),
    extractUrls(data?.data?.paths),
    extractUrls(data?.urls),
    extractUrls(data?.imageUrls),
    extractUrls(data?.data),
    extractUrls(data)
  ];

  for (const list of candidates) {
    if (list.length) return list;
  }

  return [];
}
