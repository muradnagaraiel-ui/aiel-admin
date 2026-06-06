import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import ComputerCourse from '@/models/ComputerCourses';
import EnglishCourse from '@/models/EnglishCourses';
import CodingCourse from '@/models/CodingCourses';

export async function PUT(req: NextRequest) {
  try {
    await connectDB();

    // Query URL se ID aur Model Type nikalna (?id=123&model=coding)
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const modelType = searchParams.get('model');

    if (!id || !modelType) {
      return NextResponse.json(
        { success: false, message: 'Missing document id or model type identifier.' },
        { status: 400 }
      );
    }

    const body = await req.json();
    let updatedCourse;

    // Target collection ke mutabik dynamic update selector
    switch (modelType) {
      case 'computer':
        updatedCourse = await ComputerCourse.findByIdAndUpdate(
          id,
          {
            title: body.title,
            duration: body.duration,
            actualPrice: body.actualPrice,
            discountPrice: body.discountPrice, // Handed via frontend actualPrice - discount calculations
            topics: body.topics || [],
            installments: body.installments || [],
            sortOrder: body.sortOrder || 0,
            isActive: body.isActive !== undefined ? body.isActive : true,
          },
          { new: true, runValidators: true } // { new: true } se updated data return hota hai
        );
        break;

      case 'english':
        updatedCourse = await EnglishCourse.findByIdAndUpdate(
          id,
          {
            title: body.title,
            duration: body.duration,
            actualPrice: body.actualPrice,
            discountPrice: body.discountPrice,
            lmcCharge: body.lmcCharge || 0, // English absolute exclusive
            topics: body.topics || [],
            installments: body.installments || [],
            sortOrder: body.sortOrder || 0,
            isActive: body.isActive !== undefined ? body.isActive : true,
          },
          { new: true, runValidators: true }
        );
        break;

      case 'coding':
        updatedCourse = await CodingCourse.findByIdAndUpdate(
          id,
          {
            language: body.language, // Coding absolute exclusive instead of title
            duration: body.duration,
            actualPrice: body.actualPrice,
            discountPrice: body.discountPrice,
            topics: body.topics || [],
            projects: body.projects || [], // Coding list arrays
            sortOrder: body.sortOrder || 0,
            isActive: body.isActive !== undefined ? body.isActive : true,
          },
          { new: true, runValidators: true }
        );
        break;

      default:
        return NextResponse.json(
          { success: false, message: `Unknown schema mapping variant: ${modelType}` },
          { status: 400 }
        );
    }

    if (!updatedCourse) {
      return NextResponse.json(
        { success: false, message: 'Document instance not found inside specified collection.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Course record inside ${modelType} collection patched successfully!`,
      data: updatedCourse,
    });

  } catch (error: any) {
    console.error('API UPDATE CRASH LOG =>', error);
    return NextResponse.json(
      { success: false, message: error?.message || 'Database update pipeline crashed.' },
      { status: 500 }
    );
  }
}