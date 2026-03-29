'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuthStore, useAppStore } from '@/lib/store';
import { apiClient } from '@/lib/api';
import { Menu, X, Sun, Moon, Globe, LogOut } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const { language, setLanguage, darkMode, setDarkMode } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = () => {
    apiClient.clearToken();
    logout();
    window.location.href = '/';
  };

  if (!mounted) return null;

  return (
    <nav className="sticky top-0 z-50 border-b border-white/20 bg-white/80 backdrop-blur-xl dark:bg-slate-900/80 dark:border-slate-700/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-xl text-sky-700 dark:text-sky-300">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-sky-600 text-white text-sm">N</span>
            <span>NaviMoney</span>
          </Link>

          {/* Desktop menu */}
          <div className="hidden md:flex items-center gap-6">
            {user && (
              <>
                <Link href="/dashboard" className="hover:text-indigo-600">
                  Dashboard
                </Link>
                <Link href="/lessons" className="hover:text-indigo-600">
                  Learn
                </Link>
                <Link href="/coach" className="hover:text-indigo-600">
                  AI Coach
                </Link>
                <Link href="/simulator" className="hover:text-indigo-600">
                  Simulator
                </Link>
                {user.isAdmin && (
                  <Link href="/admin" className="hover:text-indigo-600">
                    Admin
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Right side controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
              title="Toggle dark mode"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="relative group">
              <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center gap-2">
                <Globe size={20} />
              </button>
              <div className="absolute right-0 top-full hidden group-hover:block bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden shadow-lg">
                {['en', 'hi', 'ml'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`block w-full text-left px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-700 ${
                      language === lang ? 'bg-indigo-50 dark:bg-indigo-900 text-indigo-600' : ''
                    }`}
                  >
                    {lang === 'en' ? 'English' : lang === 'hi' ? 'Hindi' : 'Malayalam'}
                  </button>
                ))}
              </div>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm hidden sm:inline">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900 text-red-600"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Login
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && user && (
          <div className="md:hidden pb-4 border-t border-slate-200 dark:border-slate-700 pt-4">
            <Link href="/dashboard" className="block py-2 hover:text-indigo-600">
              Dashboard
            </Link>
            <Link href="/lessons" className="block py-2 hover:text-indigo-600">
              Learn
            </Link>
            <Link href="/coach" className="block py-2 hover:text-indigo-600">
              AI Coach
            </Link>
            <Link href="/simulator" className="block py-2 hover:text-indigo-600">
              Simulator
            </Link>
            {user.isAdmin && (
              <Link href="/admin" className="block py-2 hover:text-indigo-600">
                Admin
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
