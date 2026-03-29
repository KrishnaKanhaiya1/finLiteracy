'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';
import { LessonCard } from '@/components/LessonCard';

export default function LessonsPage() {
  const { user, isLoading: authLoading } = useAuthStore();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState<any[]>([]);
  const [category, setCategory] = useState<string>('');

  const fetchLessons = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await apiClient.getLessons(user.language || 'en', category);
      setLessons(response.lessons);
    } catch (error) {
      console.error('Failed to load lessons', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }

    if (!user) {
      return;
    }

    fetchLessons();
  }, [authLoading, user, router, category]);

  if (authLoading) return null;

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-2">Learn Financial Literacy</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8">Master money management with interactive micro-lessons</p>

      {/* Category Filter */}
      <div className="mb-8 flex flex-wrap gap-2">
        {['', 'Basics', 'Budgeting', 'Savings', 'Investing', 'Economics', 'Risk', 'Safety'].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg transition ${
              category === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {cat || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="surface-card p-6 animate-pulse h-72" />
          ))}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons.map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              onComplete={() => {
                fetchLessons();
              }}
            />
          ))}
        </div>
      )}

      {lessons.length === 0 && !loading && (
        <div className="surface-card text-center py-12">
          <p className="text-slate-600 dark:text-slate-400">No lessons found in this category.</p>
        </div>
      )}
    </div>
  );
}
