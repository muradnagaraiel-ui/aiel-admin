import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import LmcAndCertificate from "@/models/LmcAndCertificate";

// ─── PATCH: FIND BY NAME + BATCH TIME & SHIFT STATUS ───
export async function PATCH(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const { name, batchTime, status } = body;

    if (!name || !batchTime || !status) {
      return NextResponse.json(
        { success: false, message: "Invalid payload mapping parameters." },
        { status: 400 }
      );
    }

    // Finding record explicitly using compound properties (Name + BatchTime)
    const updatedRecord = await LmcAndCertificate.findOneAndUpdate(
      { name: name.trim(), batchTime: batchTime.trim() },
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedRecord) {
      return NextResponse.json(
        { success: false, message: "No match discovered for specified identity and timeframe routing vectors." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedRecord }, { status: 200 });
  } catch (error: any) {
    console.error("[LEDGER STATUS PATCH ERROR]:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to switch workflow status matrix state" },
      { status: 500 }
    );
  }
}