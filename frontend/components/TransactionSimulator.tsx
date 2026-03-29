'use client';

import { useState } from 'react';
import { apiClient } from '@/lib/api';
import toast from 'react-hot-toast';
import { CreditCard, Coffee, ShoppingBag, Loader } from 'lucide-react';

export function TransactionSimulator() {
  const [loading, setLoading] = useState(false);

  const handleSimulate = async (amount: number, merchant: string, category: string) => {
    setLoading(true);
    try {
      const response = await apiClient.simulateTransaction(amount, merchant, category);
      if (response.success) {
        toast.success(`Transaction at ${merchant} recorded!`);
      }
    } catch (error) {
      toast.error('Failed to record transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 mt-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <CreditCard className="mr-2" /> Live Spending Simulator
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Click below to simulate real-world transactions. Watch how AI analyzes your spending habits in real-time.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={() => handleSimulate(250, 'Starbucks', 'Food')}
          disabled={loading}
          className="flex items-center justify-center px-4 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors border border-slate-200 dark:border-slate-600"
        >
          <Coffee className="mr-2 text-amber-600" /> Buy Coffee (₹250)
        </button>

        <button
          onClick={() => handleSimulate(1200, 'Swiggy', 'Food')}
          disabled={loading}
          className="flex items-center justify-center px-4 py-3 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition-colors border border-slate-200 dark:border-slate-600"
        >
          <ShoppingBag className="mr-2 text-orange-500" /> Order Swiggy (₹1200)
        </button>
      </div>
    </div>
  );
}
