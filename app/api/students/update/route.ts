import { NextRequest, NextResponse } from 'next/server';
import Enquiry from '@/models/Enquiry';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, studentName, fatherName, mobileNumber, whatsappNumber, enquiryDate, gender, qualification, courseType, courseName, address, query, reason, remarks } = body;

    if (!id || !studentName || !mobileNumber || !courseType || !courseName || !qualification) {
      return NextResponse.json({ success: false, message: 'Required core registry attributes missing' }, { status: 400 });
    }

    // Mapping structural updates flawlessly to sync with mongoose Schema signatures
    const updatedRecord = await Enquiry.findByIdAndUpdate(
      id,
      {
        studentName,
        fatherName,
        mobile: mobileNumber, // Database parameter matches 'mobile'
        whatsapp: whatsappNumber, // Database parameter matches 'whatsapp'
        dob: enquiryDate ? new Date(enquiryDate) : undefined, // Database schema signature updates
        gender,
        qualification,
        courseType,
        course: courseName, // Database schema architecture uses 'course'
        address,
        query,
        whyDoYouWantThis: reason, // Database matching parameter mapping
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