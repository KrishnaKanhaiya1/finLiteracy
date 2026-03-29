'use client';

import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { AICoachChat, ScamDetector } from '@/components/Coach';
import { Loader } from 'lucide-react';

export default function CoachPage() {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="animate-spin" size={32} />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-2">Vernacular AI Coach</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-2">Ask in English, Hindi, or Malayalam. Get simple explanations with Indian examples.</p>
      <p className="text-xs text-slate-500 mb-8">Educational guidance only. No guaranteed-return promises or speculative stock tips.</p>

      <div className="grid lg:grid-cols-2 gap-8">
        <div className="surface-card p-4">
          <h2 className="text-xl font-semibold mb-4">Chat with AI Coach</h2>
          <AICoachChat />
        </div>

        <div className="surface-card p-4">
          <h2 className="text-xl font-semibold mb-4">Safety & Security</h2>
          <ScamDetector />
        </div>
      </div>
    </div>
  );
}
