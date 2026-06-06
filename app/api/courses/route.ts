import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ComputerCourse from '@/models/ComputerCourses';
import EnglishCourse from '@/models/EnglishCourses';
import CodingCourse from '@/models/CodingCourses';

export async function GET(req: NextRequest) {
  try {
    // 1. Database Connect karein
    await connectDB();

    // 2. Teeno database tables se parallel data pull karein (Performance fast rahegi)
    const [computerData, englishData, codingData] = await Promise.all([
      ComputerCourse.find({}).lean(),
      EnglishCourse.find({}).lean(),
      CodingCourse.find({}).lean(),
    ]);

    // 3. Har data asset par uski pehchan (type) lagayein taaki frontend card ko pata chale kaun kya hai
    const formattedComputer = computerData.map((course: any) => ({
      ...course,
      type: 'computer',
    }));

    const formattedEnglish = englishData.map((course: any) => ({
      ...course,
      type: 'english',
    }));

    const formattedCoding = codingData.map((course: any) => ({
      ...course,
      type: 'coding',
    }));

    // 4. Teeno arrays ko ek single master list array mein merge karein
    const masterCourseList = [
      ...formattedComputer,
      ...formattedEnglish,
      ...formattedCoding,
    ];

    // 5. SORT ORDER MATRIX LOGIC (Jo abhi humne seekha)
    // Pehle chote se bade sortOrder (0, 1, 2...) ke hisaab se sort hoga.
    // Agar do courses ka sortOrder barabar ho gaya, toh jo bilkul naya bana hai (createdAt), wo pehle dikhega!
    masterCourseList.sort((a: any, b: any) => {
      if (a.sortOrder === b.sortOrder) {
        // Tie-breaker: Newest first
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA; 
      }
      return a.sortOrder - b.sortOrder; // Ascending sort order
    });

    // 6. JSON output direct to client components
    return NextResponse.json({
      success: true,
      count: masterCourseList.length,
      data: masterCourseList,
    });

  } catch (error: any) {
    console.error('FETCH MASTER COURSES API ERROR =>', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Failed to aggregate course streams.' },
      { status: 500 }
    );
  }
}