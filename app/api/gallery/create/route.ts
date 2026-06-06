import { Buffer } from 'buffer';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Gallery from '@/models/Gallery'; // Naya Gallery Model
import imagekit from '@/lib/imagekit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const formData = await request.formData();

    // Slogan aur File fetch karein
    const slogan = formData.get('slogan') as string;
    const file = formData.get('image') as File | null;

    // Validation
    if (!slogan) {
      return NextResponse.json(
        { success: false, message: 'Slogan is required' },
        { status: 400 }
      );
    }

    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, message: 'Image file is required' },
        { status: 400 }
      );
    }

    // File ko buffer mein convert karke ImageKit par bhejna
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult = await imagekit.upload({
      file: buffer.toString('base64'),
      fileName: `gallery-${Date.now()}-${file.name}`,
      folder: '/gallery', // Gallery ke liye alag folder
    });

    // Database Entry
    const galleryItem = await Gallery.create({
      slogan,
      imageUrl: uploadResult.url,
      fileId: uploadResult.fileId,
    });

    return NextResponse.json({
      success: true,
      message: 'Gallery item uploaded successfully',
      data: galleryItem,
    });

  } catch (error: any) {
    console.error('GALLERY UPLOAD ERROR =>', error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Something went wrong during upload',
      },
      { status: 500 }
    );
  }
}