'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { ArrowRight, TrendingUp, Brain, BookOpen, Shield, Globe, BarChart3, Sparkles } from 'lucide-react';

export default function HomePage() {
  const { user } = useAuthStore();

  useEffect(() => {
    if (user) {
      window.location.href = '/dashboard';
    }
  }, [user]);

  return (
    <div>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 md:pt-20 md:pb-20">
        <div className="surface-card p-8 md:p-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:border-sky-800 dark:bg-sky-900/30 dark:text-sky-300">
            <Sparkles size={14} />
            Built for Indian youth, first-time earners, and beginner investors
          </div>
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 md:text-6xl">
            Financial literacy that feels simple, local, and actionable.
          </h1>
          <p className="mt-5 max-w-3xl text-lg text-slate-600 dark:text-slate-300 md:text-xl">
            NaviMoney helps you build emergency funds, start SIPs responsibly, avoid scams, and understand risk with an AI coach in English, Hindi, and Malayalam.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 font-semibold text-white transition hover:bg-sky-600"
            >
              Start Free <ArrowRight size={18} />
            </Link>
            <Link
              href="/login"
              className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Sign In
            </Link>
          </div>

          <div className="mt-8 grid gap-3 text-sm text-slate-600 dark:text-slate-400 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">No stock-tip hype. Long-term behavior coaching only.</div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">Deterministic risk scoring + explainable recommendations.</div>
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">Scam detector for suspicious “double money” offers.</div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">What Makes NaviMoney Useful</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="surface-card p-8">
            <Brain size={32} className="text-sky-700 mb-4" />
            <h3 className="text-xl font-semibold mb-3">AI Financial Coach</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Ask questions in your language and get beginner-friendly answers using Indian context.
            </p>
          </div>

          <div className="surface-card p-8">
            <BookOpen size={32} className="text-emerald-700 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Learn Micro-Lessons</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Master financial concepts in 2-3 minutes with interactive quizzes and badges.
            </p>
          </div>

          <div className="surface-card p-8">
            <TrendingUp size={32} className="text-emerald-700 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Investment Simulator</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Compare SIPs, fixed deposits, and index funds with interactive projections.
            </p>
          </div>

          <div className="surface-card p-8">
            <Shield size={32} className="text-red-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Scam Detection</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Paste a suspicious offer and let AI analyze it for red flags and risk.
            </p>
          </div>

          <div className="surface-card p-8">
            <Globe size={32} className="text-blue-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Multi-Language Support</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Learn in English, Hindi, Malayalam, and more. Made for India.
            </p>
          </div>

          <div className="surface-card p-8">
            <BarChart3 size={32} className="text-amber-600 mb-4" />
            <h3 className="text-xl font-semibold mb-3">Risk Profiling</h3>
            <p className="text-slate-600 dark:text-slate-300">
              Understand your risk tolerance and get personalized investment recommendations.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to build money confidence?</h2>
          <p className="text-xl mb-8 text-slate-200">Start your first emergency fund and SIP plan in minutes.</p>
          <Link
            href="/register"
            className="inline-block px-8 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-500 font-semibold"
          >
            Create My Account
          </Link>
        </div>
      </section>
    </div>
  );
}
