'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Users, Activity, Clock, Calendar, Laptop, 
  RefreshCw, LogOut, Heart, Eye, ArrowRight, Music, Mail 
} from 'lucide-react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, BarChart, Bar, Cell, PieChart, Pie
} from 'recharts';

const COLORS = ['#ff6b9d', '#ff8fb3', '#f7c873', '#e0a942', '#a78bfa', '#60a5fa'];

export default function DashboardClient() {
  const [stats, setStats] = useState(null);
  const [visits, setVisits] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [liveUsers, setLiveUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  
  const router = useRouter();

  async function fetchData(targetPage = page) {
    setRefreshing(true);
    try {
      // 1. Fetch Stats & Chart data
      const statsRes = await fetch('/api/dashboard/stats');
      if (statsRes.status === 401) {
        router.push('/dashboard/login');
        return;
      }
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.stats);
        setLiveUsers(statsData.liveUsers || []);
      }

      // 2. Fetch Visits history
      const visitsRes = await fetch(`/api/dashboard/visits?page=${targetPage}&limit=10`);
      const visitsData = await visitsRes.json();
      if (visitsData.success) {
        setVisits(visitsData.visits);
        setPagination(visitsData.pagination);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchData(page);
  }, [page]);

  async function handleLogout() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/dashboard/login');
      router.refresh();
    } catch (e) {
      console.error('Logout failed:', e);
    }
  }

  // Format Duration helper (seconds -> mm:ss)
  function formatDuration(s) {
    if (!s) return '0s';
    const m = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  }

  // Filtered visits for quick search on Browser/Device
  const filteredVisits = visits.filter(v => 
    v.browser.toLowerCase().includes(search.toLowerCase()) ||
    v.device.toLowerCase().includes(search.toLowerCase()) ||
    v.operatingSystem.toLowerCase().includes(search.toLowerCase()) ||
    v.visitId.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09070f] p-8 flex flex-col justify-center items-center">
        <Activity className="h-10 w-10 text-[#ff6b9d] animate-pulse mb-4" />
        <p className="text-gray-400 text-sm">Loading analytics dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Madam Ji Analytics <Heart className="h-6 w-6 text-[#ff6b9d] fill-[#ff6b9d] animate-pulse" />
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Real-time session insights & interactive logs database.
          </p>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <button
            onClick={() => fetchData(page)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 transition disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-2xl bg-[#ff6b9d]/10 border border-[#ff6b9d]/20 px-4 py-2.5 text-sm text-[#ff6b9d] hover:bg-[#ff6b9d]/20 transition"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Grid of Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Visits */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <div className="flex justify-between items-start text-gray-400">
            <span className="text-sm font-medium">Total Sessions</span>
            <Users className="h-5 w-5 text-[#ff6b9d]" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{stats?.totalVisits || 0}</h3>
            <p className="text-xs text-gray-500 mt-1">Total visits recorded</p>
          </div>
        </div>

        {/* Card 2: Unique Sessions */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <div className="flex justify-between items-start text-gray-400">
            <span className="text-sm font-medium">Unique Sessions</span>
            <Laptop className="h-5 w-5 text-[#f7c873]" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{stats?.uniqueSessions || 0}</h3>
            <p className="text-xs text-gray-500 mt-1">First-time load sessions</p>
          </div>
        </div>

        {/* Card 3: Avg Duration */}
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <div className="flex justify-between items-start text-gray-400">
            <span className="text-sm font-medium">Avg. Time Spent</span>
            <Clock className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{formatDuration(stats?.avgDuration)}</h3>
            <p className="text-xs text-gray-500 mt-1">Excludes quick bounces</p>
          </div>
        </div>

        {/* Card 4: Online Users */}
        <div className="rounded-3xl border border-white/10 bg-[#ff6b9d]/5 p-6 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-[#ff6b9d] opacity-5 blur-2xl"></div>
          <div className="flex justify-between items-start text-gray-400">
            <span className="text-sm font-medium">Active Right Now</span>
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#ff6b9d] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-[#ff6b9d]"></span>
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-bold text-white">{stats?.onlineRightNow || 0} Online</h3>
            <p className="text-xs text-gray-500 mt-1">Logged activity in last 3 mins</p>
          </div>
        </div>
      </div>

      {/* Live Online Activity & Weekly Visits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Active Panel */}
        <div className="lg:col-span-1 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#ff6b9d]" /> Live Activity
            </h2>
            <span className="text-xs bg-[#ff6b9d]/10 text-[#ff6b9d] px-2.5 py-1 rounded-full font-medium">
              Refresh to Update
            </span>
          </div>

          <div className="mt-4 space-y-4 flex-1 overflow-y-auto max-h-[360px] pr-1">
            {liveUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <Users className="h-8 w-8 text-gray-600 mb-2" />
                <p className="text-sm text-gray-500">No visitors currently online.</p>
              </div>
            ) : (
              liveUsers.map((user, idx) => (
                <div key={idx} className="rounded-2xl bg-white/5 border border-white/5 p-4 space-y-2 hover:border-white/10 transition">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-400 font-mono">
                      #{user.visitId.substring(0, 8)}
                    </span>
                    <span className="text-xs text-emerald-400 font-medium">
                      elapsed: {formatDuration(user.elapsedTime)}
                    </span>
                  </div>
                  <div className="text-sm text-gray-300">
                    Currently Viewing: <span className="font-semibold text-white">{user.section}</span>
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <span>{user.device}</span>
                    <span>•</span>
                    <span>{user.browser}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Weekly & Daily Chart */}
        <div className="lg:col-span-2 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#f7c873]" /> Daily Visitors
            </h2>
            <div className="text-xs text-gray-400">
              Today: {stats?.todayVisits || 0} visits | Week: {stats?.weekVisits || 0} visits
            </div>
          </div>

          <div className="w-full h-[300px]">
            {stats?.charts?.visitsPerDay?.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500">No daily data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats?.charts?.visitsPerDay} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" stroke="#6b7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#13111c', borderColor: 'rgba(255,107,157,0.2)', borderRadius: '16px', color: '#fff' }} 
                  />
                  <Line type="monotone" dataKey="visits" stroke="#ff6b9d" strokeWidth={3} activeDot={{ r: 8 }} dot={{ strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Visit History Log */}
      <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-lg font-bold text-white">Visit Sessions Database</h2>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search by browser, OS, device, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-white placeholder-gray-500 focus:border-[#ff6b9d]/50 focus:outline-none focus:ring-1 focus:ring-[#ff6b9d]/50 w-full sm:w-64 transition"
            />
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/5">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-xs font-semibold text-gray-400 uppercase">
                <th className="p-4">Visit ID</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Duration</th>
                <th className="p-4">System Context</th>
                <th className="p-4">Completed</th>
                <th className="p-4 text-right">View Path</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm text-gray-300">
              {filteredVisits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No visit logs found.
                  </td>
                </tr>
              ) : (
                filteredVisits.map((visit) => (
                  <tr key={visit.visitId} className="hover:bg-white/5 transition">
                    <td className="p-4 font-mono text-xs font-bold text-white">
                      #{visit.visitId.substring(0, 8)}
                    </td>
                    <td className="p-4">
                      <div>{new Date(visit.startedAt).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {new Date(visit.startedAt).toLocaleTimeString()}
                      </div>
                    </td>
                    <td className="p-4 text-white font-medium">
                      {formatDuration(visit.duration)}
                    </td>
                    <td className="p-4 space-y-1">
                      <div className="text-xs">{visit.device} / {visit.operatingSystem}</div>
                      <div className="text-xs text-gray-500">{visit.browser} • {visit.screenResolution}</div>
                    </td>
                    <td className="p-4">
                      {visit.completed ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ff6b9d]/10 text-[#ff6b9d] border border-[#ff6b9d]/20">
                          <Heart className="h-3 w-3 fill-[#ff6b9d]" /> Yes
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-gray-500 border border-white/5">
                          No
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/dashboard/visit/${visit.visitId}`}
                        className="inline-flex items-center gap-1 text-xs text-[#ff6b9d] hover:text-white transition font-semibold"
                      >
                        Timeline <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs">
            <span className="text-gray-500">
              Page <span className="text-white font-bold">{pagination.page}</span> of{' '}
              <span className="text-white font-bold">{pagination.totalPages}</span>
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-white/10 rounded-xl hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent text-gray-300 font-semibold transition"
              >
                Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
                className="px-4 py-2 border border-white/10 rounded-xl hover:bg-white/5 disabled:opacity-30 disabled:hover:bg-transparent text-gray-300 font-semibold transition"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
