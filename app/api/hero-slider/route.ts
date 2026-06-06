import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import HeroSlider from '@/models/HeroSlider';

export async function GET() {
  try {
    await connectDB();

    const sliders = await HeroSlider.find()
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: sliders,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch sliders',
      },
      {
        status: 500,
      }
    );
  }
}