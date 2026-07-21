'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Clock, Monitor, Heart, Gift, Music, Mail, 
  CheckCircle, Play, Pause, Compass, Activity, Eye, AlertCircle, RefreshCw, Clipboard
} from 'lucide-react';

export default function VisitTimelineClient({ visitId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  async function fetchTimeline() {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/dashboard/visit/${visitId}`);
      if (res.status === 401) {
        router.push('/dashboard/login');
        return;
      }
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (e) {
      console.error('Error fetching timeline:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchTimeline();
  }, [visitId]);

  function formatDuration(s) {
    if (!s) return '0s';
    const m = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  }

  function getEventIcon(event, section) {
    const ev = event.toLowerCase();
    const sec = section.toLowerCase();

    if (ev.includes('open') && sec.includes('gift')) return <Gift className="h-5 w-5 text-pink-400" />;
    if (ev.includes('song') || sec.includes('music')) {
      if (ev.includes('play')) return <Play className="h-5 w-5 text-emerald-400 fill-emerald-400" />;
      if (ev.includes('pause')) return <Pause className="h-5 w-5 text-amber-400" />;
      return <Music className="h-5 w-5 text-indigo-400" />;
    }
    if (ev.includes('envelope') || sec.includes('note')) return <Mail className="h-5 w-5 text-purple-400" />;
    if (ev.includes('checklist') || ev.includes('check')) return <CheckCircle className="h-5 w-5 text-blue-400" />;
    if (ev.includes('question') || ev.includes('smile')) return <Heart className="h-5 w-5 text-red-500 fill-red-500" />;
    if (ev.includes('candle') || ev.includes('blown')) return <Activity className="h-5 w-5 text-orange-400" />;
    if (ev.includes('viewed') || ev.includes('reached')) return <Eye className="h-5 w-5 text-gray-400" />;
    if (ev.includes('copy') || ev.includes('copied')) return <Clipboard className="h-5 w-5 text-teal-400" />;
    
    return <Compass className="h-5 w-5 text-gray-500" />;
  }

  function getEventDescription(e) {
    const ev = e.event;
    const sec = e.section;
    const d = e.data || {};

    if (ev === 'website_opened') return 'Opened the website';
    if (ev === 'website_closed') return 'Closed/Unloaded the website';
    if (ev === 'popup_viewed') return `Viewed Popup ${d.popup || ''}`;
    if (ev === 'popup_btn_clicked') return `Clicked "${d.button || 'Next'}" on Popup ${d.popup || ''}`;
    
    // Cake Screen
    if (ev === 'cake_viewed') return 'Entered the Birthday Cake Screen';
    if (ev === 'candle_blown') return `Blew out Candle "${d.candle || ''}"`;
    if (ev === 'cake_sequence_completed') return 'Completed blowing candles and entered main page';

    // Sections
    if (ev === 'hero_viewed') return 'Reached the Hero Header Section';
    if (ev === 'reasons_viewed') return 'Reached the "Why You Are Amazing" Section';
    if (ev === 'reasons_first_card') return 'Viewed first Reason Card';
    if (ev === 'reasons_last_card') return 'Reached final Reason Card (Card 15)';
    if (ev === 'counter_viewed') return 'Reached the "Days Counter" Section';
    
    // Letters & notes
    if (ev === 'envelope_opened') return `Opened envelope #${d.envelope || ''}`;
    if (ev === 'letter_viewed') return 'Reached the Final Letter Section';
    if (ev === 'letter_read_bottom') return 'Read the final letter to the bottom 📜';

    // Music
    if (ev === 'song_played') return `Started playing song "${d.song || ''}"`;
    if (ev === 'song_paused') return `Paused song "${d.song || ''}"`;
    if (ev === 'song_completed') return `Finished listening to song "${d.song || ''}"`;
    if (ev === 'spotify_clicked') return `Clicked Spotify button for "${d.song || ''}"`;

    // Checklist
    if (ev === 'checklist_clicked') return `Checked checklist item: "${d.item || ''}"`;

    // Final Question
    if (ev === 'final_question_answered') return `Answered the final question: "${d.option || ''}" ❤️`;

    // Clipboard
    if (ev === 'text_copied') return `Copied text from site: "${d.text || ''}"`;

    // Generic
    return `${ev.replace(/_/g, ' ')} in section "${sec}"`;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09070f] p-8 flex flex-col justify-center items-center">
        <Activity className="h-10 w-10 text-[#ff6b9d] animate-pulse mb-4" />
        <p className="text-gray-400 text-sm">Loading timeline details...</p>
      </div>
    );
  }

  if (!data?.visit) {
    return (
      <div className="min-h-screen bg-[#09070f] p-8 flex flex-col justify-center items-center">
        <AlertCircle className="h-10 w-10 text-red-400 mb-4" />
        <p className="text-gray-400 text-sm mb-4">Visit session not found.</p>
        <Link href="/dashboard" className="text-[#ff6b9d] hover:underline text-sm font-semibold flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const { visit, events } = data;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Back to Dashboard Link */}
      <div className="flex justify-between items-center">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[#ff6b9d] hover:text-white font-semibold transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
        <button
          onClick={fetchTimeline}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-white/10 transition disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Metadata card */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/5">
          <div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Session details</span>
            <h1 className="text-2xl font-extrabold text-white font-mono mt-1">
              #{visit.visitId}
            </h1>
          </div>
          <div>
            {visit.completed ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#ff6b9d]/10 text-[#ff6b9d] border border-[#ff6b9d]/20">
                <Heart className="h-3.5 w-3.5 fill-[#ff6b9d]" /> Completed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-white/5 text-gray-500 border border-white/5">
                Incomplete
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Device / OS</div>
            <div className="text-white font-medium">{visit.device}</div>
            <div className="text-gray-400 text-xs">{visit.operatingSystem}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Browser & Resolution</div>
            <div className="text-white font-medium">{visit.browser}</div>
            <div className="text-gray-400 text-xs">{visit.screenResolution}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Language / Timezone</div>
            <div className="text-white font-medium">{visit.language}</div>
            <div className="text-gray-400 text-xs">{visit.timezone}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Started At</div>
            <div className="text-white font-medium">{new Date(visit.startedAt).toLocaleDateString()}</div>
            <div className="text-gray-400 text-xs">{new Date(visit.startedAt).toLocaleTimeString()}</div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Duration</div>
            <div className="text-white font-semibold flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#ff6b9d]" />
              {formatDuration(visit.duration || (Date.now() - new Date(visit.startedAt).getTime()) / 1000)}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Total Actions</div>
            <div className="text-white font-medium">{visit.totalEvents || events.length} events logged</div>
          </div>
        </div>
      </div>

      {/* Dynamic Summary Cards */}
      {(() => {
        const openedEnvelopes = new Set();
        const checkedChecklist = new Set();
        let giftOpened = false;
        let popupsViewed = 0;
        let finalSmileAnswer = null;
        let reasonsSwipedCount = 0;
        const songsPlayed = new Set();

        events.forEach(e => {
          if (e.event === 'envelope_opened' && e.data?.envelope) {
            openedEnvelopes.add(Number(e.data.envelope));
          }
          if (e.event === 'checklist_clicked' && e.data?.item) {
            if (e.data.checked) {
              checkedChecklist.add(e.data.item);
            } else {
              checkedChecklist.delete(e.data.item);
            }
          }
          if (e.event === 'gift_opened') {
            giftOpened = true;
          }
          if (e.event === 'popup_viewed') {
            popupsViewed = Math.max(popupsViewed, Number(e.data?.popup || 0));
          }
          if (e.event === 'final_question_answered') {
            finalSmileAnswer = e.data?.option;
          }
          if (e.event === 'reason_card_viewed' && e.data?.cardIndex) {
            reasonsSwipedCount = Math.max(reasonsSwipedCount, Number(e.data.cardIndex));
          }
          if (e.event === 'song_played' && e.data?.song) {
            songsPlayed.add(e.data.song);
          }
        });

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Love Notes Summary */}
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Mail className="h-4 w-4 text-purple-400" />
                Love Notes (Opened vs. Unopened)
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3, 4, 5, 6].map(num => {
                  const isOpen = openedEnvelopes.has(num);
                  return (
                    <div 
                      key={num} 
                      className={`p-3 rounded-2xl border text-center transition ${
                        isOpen 
                          ? 'bg-purple-500/10 border-purple-500/30 text-purple-200' 
                          : 'bg-white/5 border-white/5 text-gray-500'
                      }`}
                    >
                      <div className="text-xl mb-1">{isOpen ? '✉️' : '🔒'}</div>
                      <div className="text-xs font-bold">Note {num}</div>
                      <div className="text-[10px] mt-1 uppercase font-semibold tracking-wider">
                        {isOpen ? 'Opened' : 'Unread'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Checklist & Gift & Smile Summary */}
            <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-blue-400" />
                Goals & Milestones Status
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Final Gift Opened?</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    giftOpened 
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {giftOpened ? '🎁 Opened' : '🎁 Unopened'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Make Akansha Smile?</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    finalSmileAnswer 
                      ? 'bg-[#ff6b9d]/10 text-[#ff6b9d] border border-[#ff6b9d]/20' 
                      : 'bg-white/5 text-gray-500 border border-white/5'
                  }`}>
                    {finalSmileAnswer || 'No response yet'}
                  </span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-white/5">
                  <span className="text-gray-400 font-medium">Reasons Read</span>
                  <span className="text-white font-semibold">{reasonsSwipedCount} / 15 cards</span>
                </div>

                <div className="flex flex-col py-1.5 gap-1">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400 font-medium">Checklist Checked</span>
                    <span className="text-white font-semibold">{checkedChecklist.size} options checked</span>
                  </div>
                  {checkedChecklist.size > 0 && (
                    <ul className="mt-1 space-y-1 pl-4 list-disc text-xs text-pink-300">
                      {Array.from(checkedChecklist).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Timeline view */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md space-y-8">
        <h2 className="text-lg font-bold text-white pb-4 border-b border-white/5">
          Interaction Sequence Path
        </h2>

        {events.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            No events logged during this session yet.
          </div>
        ) : (
          <div className="relative pl-6 border-l border-white/10 space-y-8 ml-3">
            {events.map((event, idx) => (
              <div key={event._id} className="relative group">
                {/* Timeline node icon */}
                <div className="absolute -left-[41px] top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#13111c] border border-white/15 text-white group-hover:border-[#ff6b9d]/50 transition shadow-md">
                  {getEventIcon(event.event, event.section)}
                </div>

                {/* Event text and metadata */}
                <div className="space-y-1 pl-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <h3 className="text-sm font-bold text-white">
                      {getEventDescription(event)}
                    </h3>
                    <span className="text-xs text-gray-500 font-medium">
                      {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 capitalize">
                    Section: <span className="font-semibold text-gray-300">{event.section}</span>
                  </div>
                  {event.data && Object.keys(event.data).length > 0 && (
                    <div className="mt-2 rounded-xl bg-white/5 p-3 text-xs font-mono text-gray-400 overflow-x-auto max-w-full">
                      {JSON.stringify(event.data, null, 2)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
