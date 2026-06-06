import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import HeroSlider from '@/models/HeroSlider';

export async function GET(_req: NextRequest) {
  try {
    await connectDB();
    const sliders = await HeroSlider.find();
    return NextResponse.json({
      success: true,
      data: sliders,
    });
  } catch (error) {
    console.error('GET SLIDERS ERROR =>', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch sliders',
      },
      { status: 500 }
    );
  }
}
