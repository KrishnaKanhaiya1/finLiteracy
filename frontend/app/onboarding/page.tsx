'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useAuthStore, useAppStore } from '@/lib/store';
import { apiClient } from '@/lib/api';
import { ShieldCheck, TrendingUp, Wallet } from 'lucide-react';

const ageGroups = [
  { label: '16-20', value: '16-20' },
  { label: '21-25', value: '21-25' },
  { label: '26-30', value: '26-30' },
];

const incomeRanges = ['< 3L', '3L-7L', '7L-15L', '> 15L'];
const savingsHabits = [
  { label: 'Just started saving', value: 'new' },
  { label: 'Save occasionally', value: 'occasional' },
  { label: 'Save every month', value: 'regular' },
  { label: 'Strong disciplined saver', value: 'strong' },
];

export default function OnboardingPage() {
  const { user, isLoading, setUser, setRiskProfile } = useAuthStore();
  const { language, setLanguage } = useAppStore();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    ageGroup: '21-25',
    incomeRange: '3L-7L',
    savingsHabit: 'occasional',
    investmentGoal: 'Build long-term wealth and stay safe from scams.',
    riskAppetite: 5,
    language: language || 'en',
  });

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, router, user]);

  if (isLoading) {
    return null;
  }

  if (!user) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiClient.updateProfile({ language: form.language });
      const riskResponse = await apiClient.updateRiskProfile({
        ageGroup: form.ageGroup,
        incomeRange: form.incomeRange,
        savingsHabit: form.savingsHabit,
        investmentGoal: form.investmentGoal,
        riskAppetite: form.riskAppetite,
      });

      setLanguage(form.language);
      setUser({ ...user, language: form.language });
      setRiskProfile({
        risk_score: riskResponse.riskProfile.riskScore,
        risk_category: riskResponse.riskProfile.riskCategory,
        recommendations: riskResponse.riskProfile.recommendations,
      });

      toast.success('Your financial profile is ready!');
      router.push('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Could not complete onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-slate-200/80 bg-white/90 p-8 shadow-xl shadow-slate-200/40 dark:border-slate-700 dark:bg-slate-900/70 dark:shadow-black/30">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Set Up Your Risk Profile</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This takes less than 2 minutes and helps NaviMoney personalize lessons, simulator ranges, and safer investing actions.
          </p>

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-medium">Preferred language</label>
              <select
                value={form.language}
                onChange={(e) => setForm((prev) => ({ ...prev, language: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none ring-sky-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="ml">Malayalam</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Age group</label>
              <div className="grid grid-cols-3 gap-2">
                {ageGroups.map((age) => (
                  <button
                    type="button"
                    key={age.value}
                    onClick={() => setForm((prev) => ({ ...prev, ageGroup: age.value }))}
                    className={`rounded-lg border px-3 py-2 text-sm ${
                      form.ageGroup === age.value
                        ? 'border-sky-600 bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-200'
                        : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {age.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Annual income range</label>
              <select
                value={form.incomeRange}
                onChange={(e) => setForm((prev) => ({ ...prev, incomeRange: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none ring-sky-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
              >
                {incomeRanges.map((range) => (
                  <option key={range} value={range}>
                    {range}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Savings habit</label>
              <div className="space-y-2">
                {savingsHabits.map((habit) => (
                  <button
                    type="button"
                    key={habit.value}
                    onClick={() => setForm((prev) => ({ ...prev, savingsHabit: habit.value }))}
                    className={`w-full rounded-lg border px-4 py-2 text-left text-sm ${
                      form.savingsHabit === habit.value
                        ? 'border-sky-600 bg-sky-50 text-sky-800 dark:bg-sky-900/30 dark:text-sky-100'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {habit.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Risk appetite: {form.riskAppetite}/10</label>
              <input
                type="range"
                min={1}
                max={10}
                value={form.riskAppetite}
                onChange={(e) => setForm((prev) => ({ ...prev, riskAppetite: Number(e.target.value) }))}
                className="w-full accent-sky-600"
              />
              <p className="mt-1 text-xs text-slate-500">1 = very cautious, 10 = high tolerance for ups and downs</p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Primary goal</label>
              <textarea
                value={form.investmentGoal}
                onChange={(e) => setForm((prev) => ({ ...prev, investmentGoal: e.target.value }))}
                rows={3}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none ring-sky-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center rounded-lg bg-sky-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:bg-slate-500"
            >
              {loading ? 'Generating profile...' : 'Finish onboarding'}
            </button>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-slate-700 dark:bg-slate-900/70">
            <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
              <Wallet size={18} />
            </div>
            <h2 className="font-semibold">Explainable scoring</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">We use your savings behavior, income range, and risk appetite to build your profile.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-slate-700 dark:bg-slate-900/70">
            <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">
              <ShieldCheck size={18} />
            </div>
            <h2 className="font-semibold">Safety first</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">NaviMoney never gives guaranteed-return promises or speculative small-cap stock tips.</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 dark:border-slate-700 dark:bg-slate-900/70">
            <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-200">
              <TrendingUp size={18} />
            </div>
            <h2 className="font-semibold">Long-term mindset</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Every recommendation is focused on emergency funds, diversification, and SIP discipline.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
