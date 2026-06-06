import { NextRequest, NextResponse } from 'next/server';
// Ensure dbConnect logic or mongoose connection wrapper is imported here if required
import Enquiry from '@/models/Enquiry'; 

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ success: false, message: 'Missing fields: id or status' }, { status: 400 });
    }

    if (!['Pending', 'Joined'].includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status validation rule criteria' }, { status: 400 });
    }

    const updatedEnquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!updatedEnquiry) {
      return NextResponse.json({ success: false, message: 'Record entry logs not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: updatedEnquiry });
  } catch (error: any) {
    console.error('Status Pipeline route error:', error);
    return NextResponse.json({ success: false, message: error.message || 'Server side breakdown error' }, { status: 500 });
  }
}