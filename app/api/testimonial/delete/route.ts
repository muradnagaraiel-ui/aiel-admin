import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Testimonial from '@/models/Testimonial';
import imagekit from '@/lib/imagekit'; // Optional: if removing asset from cloud storage directly

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: 'Record identifier ID is required for execution.',
        },
        { status: 400 }
      );
    }

    // Optional but highly recommended: Cloud asset deletion before dropping DB record
    const record = await Testimonial.findById(id);
    if (record && record.fileId) {
      try {
        await imagekit.deleteFile(record.fileId);
      } catch (imgKitErr) {
        console.warn('ImageKit Asset removal skipped or failed, proceeding with DB removal:', imgKitErr);
      }
    }

    const deletedRecord = await Testimonial.findByIdAndDelete(id);

    if (!deletedRecord) {
      return NextResponse.json(
        {
          success: false,
          message: 'Document target not found inside records.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Testimonial entry and structural cloud files purged successfully.',
    }, { status: 200 });

  } catch (error: any) {
    console.error('TESTIMONIAL DELETION ERROR =>', error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Destructive sequence handler error.',
      },
      { status: 500 }
    );
  }
}