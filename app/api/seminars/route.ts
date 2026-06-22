import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Seminar from "@/models/Seminars";

export const dynamic = "force-dynamic";

// 1. GET - Saare Seminars fetch karein sorted order me
export async function GET() {
  try {
    await connectDB();
    const seminars = await Seminar.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: seminars,
    });
  } catch (error) {
    console.error("Error fetching seminars:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch seminars" },
      { status: 500 }
    );
  }
}

// 2. POST - Naya Seminar Batch Create karein
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { batchTime, batchShift, batchStartDate, batchEndDate } = body;

    // Strict Validations
    if (!batchTime || !batchShift || !batchStartDate || !batchEndDate) {
      return NextResponse.json(
        { success: false, message: "All parameters are mandatory" },
        { status: 400 }
      );
    }

    await connectDB();

    const newSeminar = await Seminar.create({
      batchTime,
      batchShift,
      batchStartDate: new Date(batchStartDate),
      batchEndDate: new Date(batchEndDate),
      students: [],
    });

    return NextResponse.json({
      success: true,
      message: "Seminar batch created successfully",
      data: newSeminar,
    }, { status: 201 });
  } catch (error) {
    console.error("Error scheduling seminar:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create seminar batch" },
      { status: 500 }
    );
  }
}