import dbConnect from '@/lib/mongodb';
import Visit from '@/models/Visit';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    await dbConnect();

    let data;
    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await req.json();
    } else {
      const text = await req.text();
      try {
        data = JSON.parse(text);
      } catch (e) {
        const params = new URLSearchParams(text);
        data = {
          visitId: params.get('visitId'),
          endedAt: params.get('endedAt'),
          duration: params.get('duration') ? parseFloat(params.get('duration')) : null,
          completed: params.get('completed') === 'true',
        };
      }
    }

    const { visitId, endedAt, duration, completed } = data;

    if (!visitId) {
      return NextResponse.json({ error: 'visitId is required' }, { status: 400 });
    }

    const updateFields = {
      endedAt: endedAt ? new Date(endedAt) : new Date(),
      duration: typeof duration === 'number' ? duration : 0,
    };

    if (completed !== undefined) {
      updateFields.completed = !!completed;
    }

    const visit = await Visit.findOneAndUpdate(
      { visitId },
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    return NextResponse.json({ success: true, visit });
  } catch (error) {
    console.error('Error ending visit:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
