import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Testimonial from '@/models/Testimonial';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();

    // Fetch all records without filtering by isActive
    const testimonials = await Testimonial.find({})
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      count: testimonials.length,
      data: testimonials,
    }, { status: 200 });

  } catch (error: any) {
    console.error('ADMIN TESTIMONIAL GET ERROR =>', error);
    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Database fetch pipeline failed.',
      },
      { status: 500 }
    );
  }
}