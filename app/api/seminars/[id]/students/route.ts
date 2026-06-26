import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Seminar from "@/models/Seminars";

// 1. POST - Array me Naya Student add karein (With topicName)
export async function POST(
  req: NextRequest, 
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Next.js 15+ Fix: unwrap the params promise
    const { id } = await context.params;
    
    const body = await req.json();
    const { 
      name, 
      topicName, // Added mapping support here
      grammar, 
      pronunciation, 
      confidence, 
      dress, 
      phonetics, 
      content, 
      performance, 
      questions, 
      total 
    } = body;

    if (!name) {
      return NextResponse.json({ success: false, message: "Student Name required" }, { status: 400 });
    }
    if (!topicName) {
      return NextResponse.json({ success: false, message: "Seminar Topic Title is required" }, { status: 400 });
    }

    await connectDB();

    // Mongoose optimization: returnDocument 'after' replaces deprecated new: true
    const updatedSeminar = await Seminar.findByIdAndUpdate(
      id,
      {
        $push: {
          students: {
            name,
            topicName, // Injected to array schema structure
            grammar,
            pronunciation,
            confidence,
            dress,
            phonetics,
            content,
            performance,
            questions,
            total,
          },
        },
      },
      { returnDocument: 'after' } 
    );

    if (!updatedSeminar) {
      return NextResponse.json({ success: false, message: "Seminar batch not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedSeminar });
  } catch (error) {
    console.error("Error adding student evaluation:", error);
    return NextResponse.json({ success: false, message: "Failed to add record" }, { status: 500 });
  }
}

// 2. PUT - Array ke andar specific Student ki metrics Edit karein (With topicName)
export async function PUT(
  req: NextRequest, 
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Next.js 15+ Fix: unwrap the params promise
    const { id } = await context.params;
    
    const body = await req.json();
    const { 
      studentId, 
      name, 
      topicName, // Added mapping support here
      grammar, 
      pronunciation, 
      confidence, 
      dress, 
      phonetics, 
      content, 
      performance, 
      questions, 
      total 
    } = body;

    if (!studentId) {
      return NextResponse.json({ success: false, message: "Student tracking target ID is missing" }, { status: 400 });
    }

    await connectDB();

    const updatedSeminar = await Seminar.findOneAndUpdate(
      { _id: id, "students._id": studentId },
      {
        $set: {
          "students.$.name": name,
          "students.$.topicName": topicName, // Dynamic set allocation for topic editing
          "students.$.grammar": grammar,
          "students.$.pronunciation": pronunciation,
          "students.$.confidence": confidence,
          "students.$.dress": dress,
          "students.$.phonetics": phonetics,
          "students.$.content": content,
          "students.$.performance": performance,
          "students.$.questions": questions,
          "students.$.total": total,
        },
      },
      { returnDocument: 'after' }
    );

    if (!updatedSeminar) {
      return NextResponse.json({ success: false, message: "Data updates mismatch or target not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedSeminar });
  } catch (error) {
    console.error("Error editing student evaluation:", error);
    return NextResponse.json({ success: false, message: "Update operation failed" }, { status: 500 });
  }
}

// 3. DELETE - Array se user record Drop/Remove karein
export async function DELETE(
  req: NextRequest, 
  context: { params: Promise<{ id: string }> }
) {
  try {
    // Next.js 15+ Fix: unwrap the params promise
    const { id } = await context.params;
    
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ success: false, message: "Target element identifier required" }, { status: 400 });
    }

    await connectDB();

    const updatedSeminar = await Seminar.findByIdAndUpdate(
      id,
      {
        $pull: { students: { _id: studentId } },
      },
      { returnDocument: 'after' }
    );

    return NextResponse.json({ success: true, message: "Record safely unlinked", data: updatedSeminar });
  } catch (error) {
    console.error("Error deleting student:", error);
    return NextResponse.json({ success: false, message: "Delete trigger crash" }, { status: 500 });
  }
}