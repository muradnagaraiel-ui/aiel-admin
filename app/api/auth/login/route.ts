import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import Admin from "@/models/Admin"; // Apne file structure ke hisab se path sahi kar lein

// MongoDB Connection Helper (Agar aapka alag se dbConnect file hai to use use karein)
const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI || "");
};

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { password } = await req.json();

    if (!password) {
      return NextResponse.json({ message: "Password is required" }, { status: 400 });
    }

    // =========================================================================
    // ─── 1. TEMPORARY ADMIN CREATION (Ise baad mein comment kar dena) ───
    // =========================================================================
    // const existingAdmin = await Admin.findOne({ email: "tk2004kumar@gmail.com" });
    // if (!existingAdmin) {
    //   const hashedPassword = await bcrypt.hash("123456", 10);
    //   await Admin.create({
    //     email: "tk2004kumar@gmail.com",
    //     password: hashedPassword,
    //   });
    //   console.log("Admin account successfully create ho gaya!");
    // }
    // ─── END OF ADMIN CREATION ───
    // =========================================================================


    // 2. ADMIN KO FIND KAREIN (Aapke case mein single admin hai)
    const admin = await Admin.findOne({ email: "tk2004kumar@gmail.com" });
    if (!admin) {
      return NextResponse.json({ message: "Admin not found" }, { status: 404 });
    }

    // 3. BCRYPT SE PASSWORD COMPARE KAREIN
    // User jo enter kar raha hai (password) vs DB ka Hashed Password (admin.password)
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return NextResponse.json({ message: "Invalid password! Please try again." }, { status: 401 });
    }

    // 4. LOGIN SUCCESSFUL
    return NextResponse.json({ 
      success: true, 
      message: "Login successful!" ,
      email: admin.email,
    }, { status: 200 });

  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json({ message: "Server error, failed to login" }, { status: 500 });
  }
}