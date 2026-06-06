import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import HeroSlider from '@/models/HeroSlider';
import imagekit from '@/lib/imagekit';

export async function DELETE(
  req: NextRequest
) {
  try {
    await connectDB();

    const { id } = await req.json();

    const slider =
      await HeroSlider.findById(id);

    if (!slider) {
      return NextResponse.json(
        {
          success: false,
          message: 'Slider not found',
        },
        {
          status: 404,
        }
      );
    }

    // Delete image from ImageKit
    if (slider.fileId) {
      await imagekit.deleteFile(
        slider.fileId
      );
    }

    // Delete document from MongoDB
    await HeroSlider.findByIdAndDelete(
      id
    );

    return NextResponse.json({
      success: true,
      message:
        'Slider deleted successfully',
    });
  } catch (error) {
    console.error(
      'DELETE SLIDER ERROR =>',
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          'Failed to delete slider',
      },
      {
        status: 500,
      }
    );
  }
}