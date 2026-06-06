import { Buffer } from 'buffer';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import HeroSlider from '@/models/HeroSlider';
import imagekit from '@/lib/imagekit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const formData = await request.formData();

    const name = formData.get('name') as string;
    const file = formData.get('image') as File | null;

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: 'Name is required',
        },
        { status: 400 }
      );
    }

    if (!file || file.size === 0) {
      return NextResponse.json(
        {
          success: false,
          message: 'Image is required',
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResult =
      await imagekit.upload({
        file: buffer.toString('base64'),
        fileName: `${Date.now()}-${file.name}`,
        folder: '/hero-slider',
      });

    const slider = await HeroSlider.create({
      name,
      imageUrl: uploadResult.url,
      fileId: uploadResult.fileId,
    });

    return NextResponse.json({
      success: true,
      message: 'Hero slider created successfully',
      data: slider,
    });
  } catch (error: any) {
    console.error(
      'HERO SLIDER ERROR =>',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error?.message ||
          'Something went wrong',
      },
      {
        status: 500,
      }
    );
  }
}