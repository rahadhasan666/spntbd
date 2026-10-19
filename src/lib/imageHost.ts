/**
 * Free Image Hoster using FreeImage.host API (Key: 6d207e02198a847aa98d0a2a901485a5)
 * Images are uploaded directly to the free host and only their URLs are stored in the database.
 * No Firebase Storage needed!
 */
export async function uploadImage(file: File, _folder: string = 'uploads'): Promise<string> {
  // Option 1: Call internal /api/upload-image proxy (uses FreeImage.host with key 6d207e02198a847aa98d0a2a901485a5)
  try {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload-image', {
      method: 'POST',
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.url) {
        return data.url;
      }
    }
  } catch (proxyErr) {
    console.warn('/api/upload-image proxy failed, attempting direct FreeImage call...', proxyErr);
  }

  // Option 2: Direct browser call to FreeImage.host
  try {
    const formData = new FormData();
    formData.append('source', file);
    formData.append('type', 'file');
    formData.append('action', 'upload');
    formData.append('key', '6d207e02198a847aa98d0a2a901485a5');
    formData.append('format', 'json');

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
  } catch (directErr) {
    console.warn('Direct FreeImage API failed, using base64 data URL fallback...', directErr);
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
