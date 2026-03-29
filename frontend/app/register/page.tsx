'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { RegisterForm } from '@/components/AuthForms';
import Link from 'next/link';
import { useEffect } from 'react';

export default function RegisterPage() {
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
          <h1 className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-slate-600 dark:text-slate-400">Start your financial literacy journey today</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-8 rounded-lg border border-slate-200 dark:border-slate-700">
          <RegisterForm />

          <div className="mt-6 text-center">
            <p className="text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold">
                Login here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
