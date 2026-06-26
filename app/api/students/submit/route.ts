import { NextRequest, NextResponse } from 'next/server';
// import { dbConnect } from '@/lib/db'; 
import Enquiry from '@/models/Enquiry';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // ─── PURE SYNC WITH ENQUIRYMODAL PAYLOAD ───
    const { 
      studentName, 
      fatherName, 
      mobileNumber, // Fallback safe parsing check
      mobile,       // Direct base payload variables mapping 
      whatsappNumber,
      whatsapp,
      dob,          // <─── AAPKE MODAL SE AAYA HUA EXACT DOB LOG
      gender, 
      qualification, 
      courseType, 
      courseName,   // Fallback safe parsing check
      course,       // Direct base payload variables mapping
      address, 
      query, 
      reason,       // Fallback safe parsing check
      whyDoYouWantThis 
    } = body;

    // Normalizing properties value pointers safely
    const finalMobile = mobile || mobileNumber;
    const finalCourse = course || courseName;
    const finalReason = whyDoYouWantThis || reason;

    // Strict Field Validation matching front-end criteria
    if (!studentName || !finalMobile || !courseType || !finalCourse || !qualification || !dob) {
      return NextResponse.json(
        { success: false, message: 'Missing crucial registry validation parameters.' },
        { status: 400 }
      );
    }

    // Creating entry mapping directly to Mongoose Schema
    const newEnquiry = await Enquiry.create({
      studentName,
      fatherName,
      mobile: finalMobile,      
      whatsapp: whatsapp || whatsappNumber,  
      dob: new Date(dob), // <─── Bina fallback directly parse ho raha h dynamic ISO standard me
      gender,
      qualification,
      courseType,
      course: finalCourse,        
      address,
      query,
      whyDoYouWantThis: finalReason,  
      status: 'Pending'          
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