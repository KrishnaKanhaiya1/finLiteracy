'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { LoginForm } from '@/components/AuthForms';
import Link from 'next/link';
import { useEffect } from 'react';

export default function LoginPage() {
  const { user, isLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      router.push('/dashboard');
    }
  }, [isLoading, router, user]);

  if (isLoading) return null;

  if (user) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-slate-600 dark:text-slate-400">Login to your NaviMoney account</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700">
          <LoginForm />

          <div className="mt-6 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              Don't have an account?{' '}
              <Link href="/register" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                Register here
              </Link>
            </p>
          </div>

          <div className="mt-4 text-center">
            <p className="text-sm text-slate-500 mb-2">Demo Account:</p>
            <p className="text-xs text-slate-600">Email: demo@navimoney.app</p>
            <p className="text-xs text-slate-600">Password: demo123456</p>
          </div>
        </div>
      </div>
    </div>
  );
}
