import { NextRequest, NextResponse } from 'next/server';
// Ensure your dbConnect configuration wrapper is here if necessary
import Enquiry from '@/models/Enquiry'; 

export async function GET(req: NextRequest) {
  try {
    // URL se search query parameters nikalne ke liye
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status'); // 'Pending' ya 'Joined'

    // Build Query Object based on Mongoose schema rules
    const query: any = {};
    
    if (status) {
      query.status = status;
    }

    // Database se data nikalna, latest entries top par dikhane ke liye sort lagaya hai
    const studentsData = await Enquiry.find(query).sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: studentsData.length,
      data: studentsData,
    });
  } catch (error: any) {
    console.error('GET Students database extraction error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch tracking registry items data',
      },
      { status: 500 }
    );
  }
}