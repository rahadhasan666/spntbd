import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Free Image Hoster with Multi-Tier Fallback:
 * 1. Primary: Firebase Storage (using user's spnbd-87b2b bucket)
 * 2. Secondary: FreeImage.host / ImgBB Public API
 * 3. Fallback: Base64 Data URL (guarantees image display even if offline)
 */
export async function uploadImage(file: File, folder: string = 'uploads'): Promise<string> {
  // Option 1: Firebase Storage
  try {
    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
    const storageRef = ref(storage, `${folder}/${timestamp}_${cleanFileName}`);
    
    const snapshot = await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(snapshot.ref);
    if (downloadUrl) return downloadUrl;
  } catch (firebaseErr) {
    console.warn('Firebase Storage upload failed, attempting free image API fallback...', firebaseErr);
  }

  // Option 2: Free Image API (FreeImage.host / ImgBB)
  try {
    const formData = new FormData();
    formData.append('source', file);
    formData.append('type', 'file');
    formData.append('action', 'upload');
    formData.append('key', '6d207e02198a847aa98d0a2a901485a5'); // Public FreeImage API key

    const res = await fetch('https://freeimage.host/api/1/upload', {
      method: 'POST',
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.image?.url) {
        return data.image.url;
      }
    }
  } catch (apiErr) {
    console.warn('Free image API upload failed, using Data URL fallback...', apiErr);
  }

  // Option 3: Base64 Data URL Fallback
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to encode image to data URL'));
      }
    };
    reader.onerror = () => reject(new Error('Failed reading file'));
    reader.readAsDataURL(file);
  });
}
