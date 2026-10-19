import { NextRequest, NextResponse } from 'next/server';

const FREEIMAGE_API_KEY = '6d207e02198a847aa98d0a2a901485a5';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null || formData.get('image') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64String = buffer.toString('base64');

    // Send to FreeImage.host API v1
    const externalFormData = new FormData();
    externalFormData.append('key', FREEIMAGE_API_KEY);
    externalFormData.append('action', 'upload');
    externalFormData.append('source', base64String);
    externalFormData.append('format', 'json');

    const response = await fetch('https://freeimage.host/api/1/upload', {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: externalFormData,
    });

    const data = await response.json();

    if (data && data.status_code === 200 && data.image?.url) {
      return NextResponse.json({
        success: true,
        url: data.image.url,
        thumbUrl: data.image.thumb?.url || data.image.url,
        displayUrl: data.image.display_url || data.image.url,
        name: data.image.name,
      });
    }

    // If freeimage host returned error or fallback needed
    console.warn('Freeimage host error response:', data);
    return NextResponse.json(
      { error: data?.error?.message || 'Freeimage upload failed' },
      { status: 502 }
    );
  } catch (error: any) {
    console.error('Image host route error:', error);
    return NextResponse.json(
      { error: error.message || 'Image upload error' },
      { status: 500 }
    );
  }
}
