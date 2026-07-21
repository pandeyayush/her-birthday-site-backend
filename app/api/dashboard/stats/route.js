import dbConnect from '@/lib/mongodb';
import Visit from '@/models/Visit';
import Event from '@/models/Event';
import { checkAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  if (!(await checkAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();

    // 1. Core counters
    const totalVisits = await Visit.countDocuments({});
    const uniqueSessions = await Visit.countDocuments({ firstVisit: true });

    // 2. Average duration (filter out 0-sec bounces)
    const durationStats = await Visit.aggregate([
      { $match: { duration: { $gt: 0 } } },
      { $group: { _id: null, avgDuration: { $avg: '$duration' } } }
    ]);
    const avgDuration = durationStats[0]?.avgDuration || 0;

    // 3. Last visit time
    const lastVisit = await Visit.findOne().sort({ startedAt: -1 }).select('startedAt');
    const lastVisitTime = lastVisit ? lastVisit.startedAt : null;

    // 4. Online right now (active/ended within last 3 minutes)
    const threeMinutesAgo = new Date(Date.now() - 3 * 60 * 1000);
    const onlineRightNowCount = await Visit.countDocuments({
      endedAt: { $gte: threeMinutesAgo }
    });

    const onlineVisits = await Visit.find({
      endedAt: { $gte: threeMinutesAgo }
    }).select('visitId browser device startedAt endedAt');

    const liveUsers = [];
    for (const v of onlineVisits) {
      const lastEvent = await Event.findOne({ visitId: v.visitId })
        .sort({ timestamp: -1 })
        .select('section timestamp');
      liveUsers.push({
        visitId: v.visitId,
        browser: v.browser,
        device: v.device,
        section: lastEvent ? lastEvent.section : 'Opening Website',
        elapsedTime: Math.round((Date.now() - v.startedAt.getTime()) / 1000),
      });
    }

    // 5. Today's and This Week's counters
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    startOfWeek.setHours(0, 0, 0, 0);

    const todayVisits = await Visit.countDocuments({ startedAt: { $gte: startOfToday } });
    const weekVisits = await Visit.countDocuments({ startedAt: { $gte: startOfWeek } });

    // 6. Chart 1: Visits per Day (Last 10 days)
    const tenDaysAgo = new Date();
    tenDaysAgo.setDate(tenDaysAgo.getDate() - 10);
    tenDaysAgo.setHours(0, 0, 0, 0);

    const dailyStats = await Visit.aggregate([
      { $match: { startedAt: { $gte: tenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt' } },
          visits: { $sum: 1 },
          avgDuration: { $avg: '$duration' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const visitsPerDay = dailyStats.map(d => ({
      date: d._id,
      visits: d.visits,
      avgDuration: Math.round(d.avgDuration || 0)
    }));

    // 7. Chart 2: Most Viewed Sections
    const sectionViews = await Event.aggregate([
      { $group: { _id: '$section', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const mostViewedSections = sectionViews.map(s => ({
      section: s._id,
      views: s.count
    }));

    // 8. Chart 3: Song Plays
    const songPlaysStats = await Event.aggregate([
      { $match: { event: 'song_played' } },
      { $group: { _id: '$data.song', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const songPlays = songPlaysStats.map(s => ({
      name: s._id || 'Unknown',
      value: s.count
    }));

    // 9. Chart 4: Envelope Opens
    const envelopeStats = await Event.aggregate([
      { $match: { event: 'envelope_opened' } },
      { $group: { _id: '$data.envelope', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const envelopeOpens = envelopeStats.map(e => ({
      envelope: `Envelope ${e._id}`,
      opens: e.count
    }));

    // 10. Chart 5: Final Question Results
    const finalQuestionStats = await Event.aggregate([
      { $match: { event: 'final_question_answered' } },
      { $group: { _id: '$data.option', count: { $sum: 1 } } }
    ]);
    const finalQuestionResults = finalQuestionStats.map(f => ({
      name: f._id || 'No Response',
      value: f.count
    }));

    return NextResponse.json({
      success: true,
      stats: {
        totalVisits,
        uniqueSessions,
        avgDuration: Math.round(avgDuration),
        lastVisitTime,
        onlineRightNow: onlineRightNowCount,
        todayVisits,
        weekVisits,
      },
      liveUsers,
      charts: {
        visitsPerDay,
        mostViewedSections,
        songPlays,
        envelopeOpens,
        finalQuestionResults
      }
    });
  } catch (error) {
    console.error('Stats fetching error:', error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
