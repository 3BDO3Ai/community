import { api } from '../api/auth.api';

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

  return response.data.url || response.data.imageUrl || response.data;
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

  return response.data.urls || response.data.imageUrls || response.data;
}
