import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ComputerCourse from '@/models/ComputerCourses';
import EnglishCourse from '@/models/EnglishCourses';
import CodingCourse from '@/models/CodingCourses';

export async function DELETE(req: NextRequest) {
  try {
    await connectDB();

    // Query URL params parse karenge (?id=123&model=computer)
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const modelType = searchParams.get('model');

    if (!id || !modelType) {
      return NextResponse.json(
        { success: false, message: 'Missing target query specs (id/model).' },
        { status: 400 }
      );
    }

    let deletedDoc = null;

    // Exact collection mapping logic to trigger delete operations
    switch (modelType) {
      case 'computer':
        deletedDoc = await ComputerCourse.findByIdAndDelete(id);
        break;
      case 'english':
        deletedDoc = await EnglishCourse.findByIdAndDelete(id);
        break;
      case 'coding':
        deletedDoc = await CodingCourse.findByIdAndDelete(id);
        break;
      default:
        return NextResponse.json({ success: false, message: 'Invalid target collection mapping.' }, { status: 400 });
    }

    if (!deletedDoc) {
      return NextResponse.json(
        { success: false, message: 'Target log record already purged or missing.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully deleted course element from ${modelType} space database setup!`,
    });

  } catch (error: any) {
    console.error('API DELETE ENGINE BREAKDOWN =>', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'System pipeline failure during drop operation.' },
      { status: 500 }
    );
  }
}