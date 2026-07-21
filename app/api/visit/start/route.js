import dbConnect from '@/lib/mongodb';
import Visit from '@/models/Visit';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await dbConnect();
    const data = await req.json();

    const {
      visitId,
      device,
      browser,
      operatingSystem,
      screenResolution,
      language,
      timezone,
      userAgent,
      firstVisit
    } = data;

    if (!visitId) {
      return NextResponse.json({ error: 'visitId is required' }, { status: 400 });
    }

    const visit = await Visit.findOneAndUpdate(
      { visitId },
      {
        $setOnInsert: {
          visitId,
          device: device || 'Unknown',
          browser: browser || 'Unknown',
          operatingSystem: operatingSystem || 'Unknown',
          screenResolution: screenResolution || 'Unknown',
          language: language || 'Unknown',
          timezone: timezone || 'Unknown',
          userAgent: userAgent || '',
          firstVisit: !!firstVisit,
          startedAt: new Date(),
          completed: false,
          totalEvents: 0,
        }
      },
      { upsert: true, returnDocument: 'after' }
    );

    return NextResponse.json({ success: true, visit });
  } catch (error) {
    console.error('Error starting visit:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
