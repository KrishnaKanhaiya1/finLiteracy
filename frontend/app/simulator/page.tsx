'use client';

import { useAuthStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SimulatorSIP } from '@/components/SimulatorSIP';
import { Loader } from 'lucide-react';

export default function SimulatorPage() {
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
      <h1 className="text-3xl font-bold mb-2">Investment Simulator</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8">Play with SIP amount, return assumptions, and duration to understand outcome ranges.</p>

      <div className="space-y-8">
        <div className="surface-card p-6">
          <h2 className="text-2xl font-semibold mb-4">SIP Calculator</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            See how a Systematic Investment Plan (SIP) can help you build wealth through consistent investing.
          </p>
          <SimulatorSIP />
        </div>

        <div className="surface-card p-6">
          <h3 className="font-semibold mb-2">📚 Understanding SIP</h3>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            SIP allows you to invest a fixed amount regularly (monthly/weekly) in mutual funds. This helps to:
          </p>
          <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">
            <li>✓ Build discipline in investing</li>
            <li>✓ Benefit from rupee cost averaging</li>
            <li>✓ Reduce impact of market volatility</li>
            <li>✓ Harness the power of compounding</li>
          </ul>
          <p className="mt-4 text-xs text-slate-500">Disclaimer: Projections are not guarantees and should not be treated as individual investment advice.</p>
        </div>
      </div>
    </div>
  );
}
