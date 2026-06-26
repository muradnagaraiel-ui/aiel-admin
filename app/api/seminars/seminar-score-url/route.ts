import { Buffer } from 'buffer';
import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Seminar from '@/models/Seminars';
import imagekit from '@/lib/imagekit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const formData = await request.formData();

    // Fetch form elements
    const seminarId = formData.get('seminarId') as string;
    const file = formData.get('image') as File | null;

    // Validation checks
    if (!seminarId) {
      return NextResponse.json(
        { success: false, message: 'Seminar ID is required' },
        { status: 400 }
      );
    }

    if (!file || file.size === 0) {
      return NextResponse.json(
        { success: false, message: 'Image file is required' },
        { status: 400 }
      );
    }

    // 1. Verify if the Seminar batch exists
    const existingSeminar = await Seminar.findById(seminarId);
    if (!existingSeminar) {
      return NextResponse.json(
        { success: false, message: 'Seminar batch not found' },
        { status: 404 }
      );
    }

    // 2. CHECK & DELETE PIPELINE: Remove the previous file from ImageKit if fileId exists
    const oldFileId = existingSeminar.fileId;

    if (oldFileId && oldFileId.trim() !== "") {
      try {
        await imagekit.deleteFile(oldFileId);
        console.log(`[IMAGEKIT SUCCESS] Old asset permanently deleted. ID: ${oldFileId}`);
      } catch (deleteError) {
        // Safe bypass if the file was already deleted manually from the dashboard
        console.warn('[IMAGEKIT WARNING] Existing asset deletion skipped or failed:', deleteError);
      }
    }

    // 3. FILE SYSTEM BUFFER CONVERSION
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload the new image to ImageKit
    const uploadResult = await imagekit.upload({
      file: buffer.toString('base64'),
      fileName: `scoreboard-${Date.now()}-${file.name}`,
      folder: '/seminar-scores',
    });

    // 4. DATABASE UPDATES SYNC
    existingSeminar.scoreImageUrl = uploadResult.url;
    existingSeminar.fileId = uploadResult.fileId; // Save new fileId for future tracking/deletions

    await existingSeminar.save();

    return NextResponse.json({
      success: true,
      message: oldFileId 
        ? 'Previous scoreboard deleted and new asset updated successfully.' 
        : 'Scoreboard uploaded and synchronized successfully.',
      data: existingSeminar,
    });

  } catch (error: any) {
    console.error('[API ROUTE ERROR] Seminar scoreboard pipeline failed:', error);

    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Internal server error occurred during data synchronization.',
      },
      { status: 500 }
    );
  }
}