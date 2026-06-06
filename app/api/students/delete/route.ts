import { NextRequest, NextResponse } from 'next/server';
import Enquiry from '@/models/Enquiry';

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    if (!id) return NextResponse.json({ success: false, message: 'Missing record id parameter.' }, { status: 400 });

    const purgedDoc = await Enquiry.findByIdAndDelete(id);
    if (!purgedDoc) return NextResponse.json({ success: false, message: 'Document data entity not found.' }, { status: 404 });

    return NextResponse.json({ success: true, message: 'Purged record successfully.' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}