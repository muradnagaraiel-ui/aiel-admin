import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Seminar from "@/models/Seminars";
import mongoose from "mongoose";

// Destructure context directly, and mark params as a Promise type
export async function GET(
  req: NextRequest, 
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Next.js 15+ standard constraint rule bypass: unwrap the promise first
    const { id } = await context.params;

    console.debug("API: GET /api/seminars/:id called with id ->", id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.warn("API: Invalid ObjectId received:", id);
      return NextResponse.json(
        { success: false, message: "Invalid seminar id" }, 
        { status: 400 }
      );
    }

    await connectDB();
    const seminar = await Seminar.findById(id).lean();

    if (!seminar) {
      return NextResponse.json(
        { success: false, message: "Seminar batch not found" }, 
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: seminar });
  } catch (error: any) {
    console.error("Runtime exception inside Dynamic single fetch:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Internal Server Error" }, 
      { status: 500 }
    );
  }
}