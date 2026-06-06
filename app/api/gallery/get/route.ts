import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Gallery from '@/models/Gallery';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();

    // Latest gallery items ko pehle fetch karne ke liye
    const items = await Gallery.find({}).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: items,
    });
  } catch (error: any) {
    console.error('GALLERY GET ERROR =>', error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Failed to fetch gallery items',
      },
      { status: 500 }
    );
  }
}