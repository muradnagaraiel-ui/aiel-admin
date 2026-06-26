import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import Admin from "@/models/Admin";

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI || "");
};

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json({ message: "Email and OTP are both required" }, { status: 400 });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin || !admin.otp) {
      return NextResponse.json({ message: "Invalid request or OTP not generated" }, { status: 400 });
    }

    // OTP match karein
    if (admin.otp !== otp) {
      return NextResponse.json({ message: "Invalid OTP! Please enter the correct code." }, { status: 401 });
    }

    // Success response (Bina OTP clear kiye abhi, kyunki agli API ko validation check chahiye ho sakti hai)
    return NextResponse.json({ success: true, message: "OTP verified successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("VERIFY OTP API Error:", error);
    return NextResponse.json({ message: "Server status checking failed" }, { status: 500 });
  }
}