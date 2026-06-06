import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Testimonial from '@/models/Testimonial';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { id, isActive } = body;

    if (!id || typeof isActive !== 'boolean') {
      return NextResponse.json(
        {
          success: false,
          message: 'Document ID and explicit isActive boolean value are required.',
        },
        { status: 400 }
      );
    }

    const updatedTestimonial = await Testimonial.findByIdAndUpdate(
      id,
      { isActive },
      { new: true } // Returns updated document
    );

    if (!updatedTestimonial) {
      return NextResponse.json(
        {
          success: false,
          message: 'No testimonial record found matching the provided ID.',
        },
        { status: 444 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Visibility status modified successfully.',
      data: updatedTestimonial,
    }, { status: 200 });

  } catch (error: any) {
    console.error('TESTIMONIAL TOGGLE ERROR =>', error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Internal status updating pipeline failed.',
      },
      { status: 500 }
    );
  }
}