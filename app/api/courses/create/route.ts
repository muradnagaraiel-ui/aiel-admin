import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ComputerCourse from '@/models/ComputerCourses';
import EnglishCourse from '@/models/EnglishCourses';
import CodingCourse from '@/models/CodingCourses';

export async function POST(req: NextRequest) {
  try {
    // 1. Database Connection check
    await connectDB();

    // 2. Query URL se model ka type nikalna (?model=coding)
    const { searchParams } = new URL(req.url);
    const modelType = searchParams.get('model');

    // 3. Request Body se data nikalna
    const body = await req.json();

    if (!modelType) {
      return NextResponse.json(
        { success: false, message: 'Model search parameter is missing from route query.' },
        { status: 400 }
      );
    }

    let savedCourse;

    // 4. Dynamic routing condition based on structural types
    switch (modelType) {
      case 'computer':
        // ComputerCourse Schema fields matching validation
        if (!body.title || !body.duration || body.actualPrice === undefined) {
          return NextResponse.json({ success: false, message: 'Missing core computer specs fields.' }, { status: 400 });
        }
        savedCourse = await ComputerCourse.create({
          title: body.title,
          duration: body.duration,
          actualPrice: body.actualPrice,
          discountPrice: body.discountPrice, // Handed direct calculation from frontend
          topics: body.topics || [],
          installments: body.installments || [],
          sortOrder: body.sortOrder || 0,
          isActive: body.isActive !== undefined ? body.isActive : true,
        });
        break;

      case 'english':
        // EnglishCourse Schema fields matching validation
        if (!body.title || !body.duration || body.actualPrice === undefined) {
          return NextResponse.json({ success: false, message: 'Missing core english specs fields.' }, { status: 400 });
        }
        savedCourse = await EnglishCourse.create({
          title: body.title,
          duration: body.duration,
          actualPrice: body.actualPrice,
          discountPrice: body.discountPrice,
          lmcCharge: body.lmcCharge || 0, // English Exclusive field
          topics: body.topics || [],
          installments: body.installments || [],
          sortOrder: body.sortOrder || 0,
          isActive: body.isActive !== undefined ? body.isActive : true,
        });
        break;

      case 'coding':
        // CodingCourse Schema fields matching validation (uses language instead of title)
        if (!body.language || !body.duration || body.actualPrice === undefined) {
          return NextResponse.json({ success: false, message: 'Missing core coding language specs fields.' }, { status: 400 });
        }
        savedCourse = await CodingCourse.create({
          language: body.language, // Coding Exclusive field
          duration: body.duration,
          actualPrice: body.actualPrice,
          discountPrice: body.discountPrice,
          topics: body.topics || [],
          projects: body.projects || [], // Coding Exclusive array field
          sortOrder: body.sortOrder || 0,
          isActive: body.isActive !== undefined ? body.isActive : true,
        });
        break;

      default:
        return NextResponse.json(
          { success: false, message: `Invalid model collection type: ${modelType}` },
          { status: 400 }
        );
    }

    // 5. Success Response back to client modal
    return NextResponse.json({
      success: true,
      message: `Course successfully pushed to ${modelType} table asset ledger!`,
      data: savedCourse,
    });

  } catch (error: any) {
    console.error('API ROUTE PERSISTENCE CRASH =>', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Internal database persistence breakdown.' },
      { status: 500 }
    );
  }
}