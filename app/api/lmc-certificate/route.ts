import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
// Aapka MongoDB connection helper path
import LmcAndCertificate from "@/models/LmcAndCertificate"; // Jo model aapne diya tha uska path

// ─── 1. GET: FETCH ALL RECORDS ───
export async function GET() {
  try {
    await connectDB();
    const data = await LmcAndCertificate.find({}).sort({ createdAt: -1 });
    
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error: any) {
    console.error("[LEDGER GET ERROR]:", error);
    return NextResponse.json({ success: false, message: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// ─── 2. POST: CREATE NEW RECORD ───
export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, batchTime, cardType, status } = body;

    if (!name || !batchTime || !cardType) {
      return NextResponse.json({ success: false, message: "Missing required operational parameters." }, { status: 400 });
    }

    const newRecord = await LmcAndCertificate.create({
      name,
      batchTime,
      cardType,
      status: status || "Not Issued"
    });

    return NextResponse.json({ success: true, data: newRecord }, { status: 201 });
  } catch (error: any) {
    console.error("[LEDGER POST ERROR]:", error);
    return NextResponse.json({ success: false, message: error.message || "Database entry failed" }, { status: 500 });
  }
}

// ─── 3. PUT: OVERWRITE/EDIT EXISTING RECORD ───
export async function PUT(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { id, name, batchTime, cardType, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, message: "Target identifier ID missing." }, { status: 400 });
    }

    const updatedRecord = await LmcAndCertificate.findByIdAndUpdate(
      id,
      { name, batchTime, cardType, status },
      { new: true, runValidators: true }
    );

    if (!updatedRecord) {
      return NextResponse.json({ success: false, message: "Record instance not found in cluster grid." }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedRecord }, { status: 200 });
  } catch (error: any) {
    console.error("[LEDGER PUT ERROR]:", error);
    return NextResponse.json({ success: false, message: error.message || "Failed to update record details" }, { status: 500 });
  }
}

// ─── 4. DELETE: PURGE RECORD ROW ───
export async function DELETE(req: NextRequest) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, message: "Missing resource identifier parameter." }, { status: 400 });
    }

    const deletedRecord = await LmcAndCertificate.findByIdAndDelete(id);

    if (!deletedRecord) {
      return NextResponse.json({ success: false, message: "Requested tracking target not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Resource document purged successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("[LEDGER DELETE ERROR]:", error);
    return NextResponse.json({ success: false, message: error.message || "Purge execution failed" }, { status: 500 });
  }
}