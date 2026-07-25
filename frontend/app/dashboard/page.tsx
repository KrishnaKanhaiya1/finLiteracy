'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { BarChart3, TrendingUp, BookOpen, Brain, Zap, Award, MessageSquare, ShieldCheck } from 'lucide-react';
import { Loader } from 'lucide-react';
import { useNudgeStream } from '@/lib/useNudgeStream';
import { TransactionSimulator } from '@/components/TransactionSimulator';

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<any>(null);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  
  // Initialize Real-time nudge listener from Firebase mapping via SSE
  useNudgeStream();

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (!user) {
      return;
    }

    const loadDashboard = async () => {
      try {
        const response = await apiClient.getUserDashboard();
        setDashboard(response.dashboard);
      } catch (error) {
        console.error('Failed to load dashboard', error);
        setDashboardError('Unable to load dashboard data. Please try signing in again.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  if (!user) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  if (dashboardError) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="surface-card p-6">
          <h2 className="text-xl font-semibold mb-2">Dashboard Temporarily Unavailable</h2>
          <p className="text-slate-600 dark:text-slate-300">{dashboardError}</p>
        </div>
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Welcome, {dashboard.user.name}</h1>
        <p className="text-slate-600 dark:text-slate-400">Track your literacy score, keep your investing behavior safe, and follow your next best actions.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-600 dark:text-slate-400">Lessons Completed</div>
            <BookOpen className="text-blue-600" />
          </div>
          <div className="text-3xl font-bold">{dashboard.lessonStats?.total_completed || 0}</div>
          <div className="text-xs text-slate-500 mt-2">+10 XP earned</div>
        </div>

        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-600 dark:text-slate-400">Total XP</div>
            <Zap className="text-yellow-600" />
          </div>
          <div className="text-3xl font-bold">{dashboard.lessonStats?.total_xp || 0}</div>
          <div className="text-xs text-slate-500 mt-2">Keep learning!</div>
        </div>

        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-600 dark:text-slate-400">Risk Level</div>
            <TrendingUp className="text-green-600" />
          </div>
          <div className="text-2xl font-bold">{dashboard.riskProfile?.risk_category || 'Unknown'}</div>
          <div className="text-xs text-slate-500 mt-2">Risk Score: {dashboard.riskProfile?.risk_score || 0}</div>
        </div>

        <div className="surface-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="text-slate-600 dark:text-slate-400">Health Score</div>
            <Award className="text-purple-600" />
          </div>
          <div className="text-3xl font-bold">{Math.round(dashboard.healthScore?.score || 0)}/100</div>
          <div className="text-xs text-slate-500 mt-2">Financial health</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="surface-card p-6 lg:col-span-1">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Brain size={24} className="text-indigo-600" />
            Recommended Next Steps
          </h2>
          <ul className="space-y-3">
            {dashboard.recommendedActions?.map((action: string, index: number) => (
              <li key={index} className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-indigo-100 dark:bg-indigo-900 text-indigo-600 rounded-full flex items-center justify-center text-xs">
                  ✓
                </div>
                <span className="text-sm text-slate-700 dark:text-slate-300">{action}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex gap-2">
            <a
              href="/lessons"
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-center text-sm"
            >
              Start Learning
            </a>
            <a
              href="/coach"
              className="flex-1 px-4 py-2 bg-sky-700 text-white rounded-lg hover:bg-sky-600 text-center text-sm"
            >
              Ask Coach
            </a>
          </div>
        </div>

        <div className="surface-card p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <BarChart3 size={24} className="text-green-600" />
            Your Learning Path
          </h2>

          {dashboard.riskProfile && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Risk Profile</p>
                <div className="bg-indigo-50 dark:bg-indigo-900 p-3 rounded-lg">
                  <p className="font-semibold text-indigo-900 dark:text-indigo-100">
                    {dashboard.riskProfile.risk_category} Investor
                  </p>
                  <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
                    You're suited for balanced investments with moderate growth potential.
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Suggested Learning Track</p>
                <ul className="text-sm space-y-2">
                  {(dashboard.riskProfile.recommendations || []).slice(0, 3).map((rec: string, idx: number) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-green-600">→</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                <MessageSquare size={16} />
                Last 5 coach interactions
              </h3>
              <div className="space-y-2 text-sm">
                {(dashboard.recentActivity || []).length === 0 && (
                  <p className="text-slate-500">No interactions yet. Ask your first question in AI Coach.</p>
                )}
                {(dashboard.recentActivity || []).map((activity: any, index: number) => (
                  <div key={index} className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800/70">
                    <div className="font-medium capitalize">{activity.role}</div>
                    <div className="text-slate-600 dark:text-slate-400 line-clamp-2">{activity.content}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                <ShieldCheck size={16} />
                Responsible investing note
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                NaviMoney gives education-first guidance. It does not provide guaranteed returns or speculative stock tips.
              </p>
            </div>
          </div>

          <TransactionSimulator />
        </div>
      </div>
    </div>
  );
}
