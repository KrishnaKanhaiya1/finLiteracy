'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Loader } from 'lucide-react';

export function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await apiClient.getAdminDashboard();
        setAnalytics(response.analytics);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin" />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-600">Error loading analytics: {error}</div>;
  }

  if (!analytics) return null;

  const riskData = analytics.riskDistribution.map((item: any) => ({
    name: item.risk_category,
    value: Number(item.count || 0),
  }));

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b'];

  return (
    <div className="space-y-6">
      {/* Key metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Users</div>
          <div className="text-3xl font-bold">{Number(analytics.userStats.total_users || 0)}</div>
          <div className="text-xs text-green-600 mt-2">+{analytics.userStats.new_users_week} this week</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-600 dark:text-slate-400">Total Lessons</div>
          <div className="text-3xl font-bold">{Number(analytics.lessonStats.total_lessons || 0)}</div>
          <div className="text-xs text-slate-500 mt-2">{analytics.lessonStats.total_completions} completions</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-600 dark:text-slate-400">Avg. Quiz Score</div>
          <div className="text-3xl font-bold">{Number(analytics.lessonStats.average_score || 0).toFixed(1)}</div>
          <div className="text-xs text-slate-500 mt-2">out of 100</div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
          <div className="text-sm text-slate-600 dark:text-slate-400">Scam Reports</div>
          <div className="text-3xl font-bold">{Number(analytics.scamReports.total || 0)}</div>
          <div className="text-xs text-red-600 mt-2">{analytics.scamReports.detected} detected</div>
        </div>
      </div>

      {/* Risk Distribution */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-4">Risk Profile Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={riskData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, value }) => `${name}: ${value}`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {riskData.map((entry: any, index: number) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Top Lessons */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold mb-4">Top Lessons</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={analytics.topLessons}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="title" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="completion_count" fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
