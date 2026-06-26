import { NextRequest, NextResponse } from 'next/server';
import Enquiry from '@/models/Enquiry';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    
    // ─── SAFE DESTURCTURING: BOTH FRONTEND LOGICS SUPPORTED ───
    const { 
      id, 
      studentName, 
      fatherName, 
      mobileNumber,    // Purane components ke liye
      mobile,          // Naye EnquiryModal payload se
      whatsappNumber, 
      whatsapp,
      enquiryDate,     // Purane components ke liye
      dob,             // Naye EnquiryModal payload se (Date of Birth)
      gender, 
      qualification, 
      courseType, 
      courseName,      // Purane components ke liye
      course,          // Naye EnquiryModal payload se
      address, 
      query, 
      reason,          // Purane components ke liye
      whyDoYouWantThis,// Naye EnquiryModal payload se
      remarks 
    } = body;

    // Fallback normalizers (Jo bhi data present ho, use pull karein)
    const finalMobile = mobile || mobileNumber;
    const finalCourse = course || courseName;
    const finalReason = whyDoYouWantThis || reason;
    const finalDob = dob || enquiryDate;

    // Strict Field Validation
    if (!id || !studentName || !finalMobile || !courseType || !finalCourse || !qualification) {
      return NextResponse.json({ 
        success: false, 
        message: 'Required core registry attributes missing or structurally invalid' 
      }, { status: 400 });
    }

    // Mapping structural updates flawlessly to sync with mongoose Schema signatures
    const updatedRecord = await Enquiry.findByIdAndUpdate(
      id,
      {
        studentName,
        fatherName,
        mobile: finalMobile, 
        whatsapp: whatsapp || whatsappNumber, 
        dob: finalDob ? new Date(finalDob) : undefined, // <─── Dob parse handler 100% stable
        gender,
        qualification,
        courseType,
        course: finalCourse, 
        address,
        query,
        whyDoYouWantThis: finalReason, 
        remarks,
      },
      { new: true, runValidators: true }
    );

    if (!updatedRecord) {
      return NextResponse.json({ success: false, message: 'Failed to locate target record identity log' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedRecord });
  } catch (error: any) {
    console.error('Master Update pipeline crash:', error);
    return NextResponse.json({ success: false, message: error.message || 'Internal pipeline execution mistake' }, { status: 500 });
  }
}