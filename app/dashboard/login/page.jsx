'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Heart, ShieldAlert } from 'lucide-react';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (res.ok) {
        router.push('/dashboard');
        router.refresh();
      } else {
        setError(data.error || 'Invalid password');
      }
    } catch (err) {
      setError('Connection failed. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#09070f] px-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-[#ff6b9d] opacity-10 blur-[100px]"></div>
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-[#f7c873] opacity-10 blur-[100px]"></div>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-2xl shadow-2xl relative z-10">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ff6b9d]/10 text-[#ff6b9d] border border-[#ff6b9d]/20">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Madam Ji Admin <Heart className="h-5 w-5 text-[#ff6b9d] fill-[#ff6b9d]" />
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Enter the admin password to access the analytics dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white placeholder-gray-600 focus:border-[#ff6b9d]/50 focus:outline-none focus:ring-1 focus:ring-[#ff6b9d]/50 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-gradient-to-r from-[#ff6b9d] to-[#ff8fb3] py-4 text-sm font-semibold text-white shadow-lg shadow-[#ff6b9d]/25 hover:opacity-95 transition disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Access Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
