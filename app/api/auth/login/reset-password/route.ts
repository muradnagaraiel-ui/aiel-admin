import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Admin from "@/models/Admin";

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI || "");
};

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are both required" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters long" }, { status: 400 });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return NextResponse.json({ message: "Admin account not found" }, { status: 404 });
    }

    // 1. Naye password ko hash karein
    const hashedPassword = await bcrypt.hash(password, 10);

    // 2. Password ko update karein aur security ke liye OTP block reset kar dein
    admin.password = hashedPassword;
    admin.otp = null; // Taaki purana OTP dobara use na ho sake
    
    await admin.save();

    return NextResponse.json({ success: true, message: "Password updated successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("RESET PASSWORD API Error:", error);
    return NextResponse.json({ message: "Password reset failed" }, { status: 500 });
  }
}