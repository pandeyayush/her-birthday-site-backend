import dbConnect from '@/lib/mongodb';
import Visit from '@/models/Visit';
import Event from '@/models/Event';
import { checkAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(req, { params }) {
  if (!(await checkAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const resolvedParams = await params;
    const visitId = resolvedParams.id;

    if (!visitId) {
      return NextResponse.json({ error: 'visitId is required' }, { status: 400 });
    }

    const visit = await Visit.findOne({ visitId });
    if (!visit) {
      return NextResponse.json({ error: 'Visit not found' }, { status: 404 });
    }

    const events = await Event.find({ visitId }).sort({ timestamp: 1 });

    return NextResponse.json({
      success: true,
      visit,
      events
    });
  } catch (error) {
    console.error('Visit timeline error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
