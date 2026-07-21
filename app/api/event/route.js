import dbConnect from '@/lib/mongodb';
import Event from '@/models/Event';
import Visit from '@/models/Visit';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { visitId, event, section, data } = body;

    if (!visitId || !event || !section) {
      return NextResponse.json({ error: 'visitId, event, and section are required' }, { status: 400 });
    }

    const newEvent = await Event.create({
      visitId,
      event,
      section,
      data: data || {},
      timestamp: new Date(),
    });

    const isCompletionEvent = (
      event === 'final_question_answered' ||
      event === 'yes_you_did' ||
      event === 'a_little' ||
      (section === 'final_question' && event === 'clicked')
    );

    const updateFields = {
      $inc: { totalEvents: 1 },
      $set: { endedAt: new Date() }
    };

    if (isCompletionEvent) {
      updateFields.$set.completed = true;
    }

    await Visit.findOneAndUpdate(
      { visitId },
      updateFields,
      { returnDocument: 'after', upsert: true }
    );

    return NextResponse.json({ success: true, event: newEvent });
  } catch (error) {
    console.error('Error logging event:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
