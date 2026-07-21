import dbConnect from '@/lib/mongodb';
import Visit from '@/models/Visit';
import { checkAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET(req) {
  if (!(await checkAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    const total = await Visit.countDocuments({});
    const visits = await Visit.find({})
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(limit);

    return NextResponse.json({
      success: true,
      visits,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Visits query error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
