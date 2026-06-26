import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import nodemailer from "nodemailer";
import Admin from "@/models/Admin";

const connectDB = async () => {
  if (mongoose.connection.readyState >= 1) return;
  await mongoose.connect(process.env.MONGODB_URI || "");
};

// NodeMailer Transporter Configuration
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    // 1. Find Admin account
    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return NextResponse.json({ message: "Admin account not found" }, { status: 404 });
    }

    // 2. Generate a secure 6-digit random numeric string OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 3. Save OTP to admin document
    admin.otp = otp;
    await admin.save();

    // 4. Send Premium Styled Email via Nodemailer
    const mailOptions = {
      from: `"AIEL Security Center" <${process.env.EMAIL_USER}>`,
      to: admin.email,
      subject: "🔒 AIEL Portal - Secure Verification Passkey Reset",
      html: `
        <div style="background-color: #030712; padding: 40px 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; text-align: center;">
          <div style="max-width: 480px; margin: 0 auto; background: #090f30; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 24px; padding: 35px; text-align: left; box-shadow: 0 20px 40px rgba(0,0,0,0.5);">
            
            <div style="border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 20px; margin-bottom: 25px;">
              <span style="font-size: 10px; font-weight: 800; letter-spacing: 2px; color: #D61C22; text-transform: uppercase; background: rgba(214, 28, 34, 0.1); padding: 5px 12px; border-radius: 50px;">
                Security Authentication
              </span>
              <h2 style="font-size: 24px; font-weight: 900; color: #ffffff; margin: 15px 0 5px 0; tracking-tight: -0.05em;">
                AIEL <span style="color: #D61C22;">Admin</span> Portal
              </h2>
            </div>

            <p style="font-size: 14px; color: #94a3b8; line-height: 1.6; margin: 0 0 20px 0;">
              We received a request to reset your admin portal passkey. Use the secure verification code below to authorize this change.
            </p>

            <div style="background: linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: 25px; text-align: center; margin: 30px 0;">
              <span style="font-size: 11px; font-weight: 700; color: #64748b; letter-spacing: 1px; text-transform: uppercase; display: block; margin-bottom: 10px;">
                Your Verification Code
              </span>
              <div style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #ffffff; text-shadow: 0 2px 10px rgba(214, 28, 34, 0.3); padding-left: 8px;">
                ${otp}
              </div>
            </div>

            <p style="font-size: 12px; color: #ef4444; font-weight: 500; margin: 0 0 10px 0; text-align: center;">
              ⚠️ This code will expire shortly for security reasons.
            </p>
            
            <div style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 20px; margin-top: 25px;">
              <p style="font-size: 11px; color: #475569; line-height: 1.5; margin: 0;">
                If you did not initiate this passkey recovery request, please log in to review your account details or ignore this email completely.
              </p>
            </div>

          </div>
          
          <p style="font-size: 11px; color: #334155; margin-top: 20px; text-align: center; font-weight: 500;">
            © 2026 AIEL Management Group. All Rights Reserved.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true, message: "OTP sent successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("GET OTP API Error:", error);
    return NextResponse.json({ message: "Server error, failed to send OTP" }, { status: 500 });
  }
}