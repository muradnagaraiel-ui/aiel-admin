import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Gallery from '@/models/Gallery';
import imagekit from '@/lib/imagekit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    // Request body se document ID read karein
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'Item ID is required' },
        { status: 400 }
      );
    }

    // Pehle document fetch karein taaki fileId mil sake
    const itemToDelete = await Gallery.findById(id);
    
    if (!itemToDelete) {
      return NextResponse.json(
        { success: false, message: 'Gallery item not found' },
        { status: 404 }
      );
    }

    // 1. ImageKit cloud storage se image delete karein
    if (itemToDelete.fileId) {
      await imagekit.deleteFile(itemToDelete.fileId);
    }

    // 2. Database se record delete karein
    await Gallery.findByIdAndDelete(id);

    return NextResponse.json({
      success: true,
      message: 'Gallery item and cloud media deleted successfully',
    });

  } catch (error: any) {
    console.error('GALLERY DELETE ERROR =>', error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Something went wrong during deletion',
      },
      { status: 500 }
    );
  }
}