import { NextRequest, NextResponse } from 'next/server';
// import { dbConnect } from '@/lib/db'; // Agar database connection wrapper use kar rahe ho
import Enquiry from '@/models/Enquiry';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Destructuring frontend formData
    const { 
      studentName, 
      fatherName, 
      mobileNumber, 
      whatsappNumber, 
      enquiryDate, 
      gender, 
      qualification, 
      courseType, 
      courseName, 
      address, 
      query, 
      reason 
    } = body;

    // Field Validation
    if (!studentName || !mobileNumber || !courseType || !courseName || !qualification) {
      return NextResponse.json(
        { success: false, message: 'Missing required registry parameters.' },
        { status: 400 }
      );
    }

    // Creating entry mapping to Mongoose Schema
    const newEnquiry = await Enquiry.create({
      studentName,
      fatherName,
      mobile: mobileNumber,      // Schema mapping
      whatsapp: whatsappNumber,  // Schema mapping
      dob: enquiryDate ? new Date(enquiryDate) : undefined,
      gender,
      qualification,
      courseType,
      course: courseName,        // Schema mapping
      address,
      query,
      whyDoYouWantThis: reason,  // Schema mapping
      status: 'Pending'          // Default status
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Enquiry logged into database successfully!',
      data: newEnquiry 
    });

  } catch (error: any) {
    console.error("Enquiry submission crash:", error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal pipeline error.' },
      { status: 500 }
    );
  }
}