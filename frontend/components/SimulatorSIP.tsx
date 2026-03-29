'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import dynamic from 'next/dynamic';
import { Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const LineChart = dynamic(() => import('recharts').then(mod => mod.LineChart), { ssr: false });
const Line = dynamic(() => import('recharts').then(mod => mod.Line), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });

export function SimulatorSIP() {
  const [monthlyAmount, setMonthlyAmount] = useState(5000);
  const [returnRate, setReturnRate] = useState(12);
  const [years, setYears] = useState(10);
  const [result, setResult] = useState<any>(null);
  const [comparison, setComparison] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const handleSimulate = async () => {
    console.log("Simulate clicked", { monthlyAmount, returnRate, years });

    setLoading(true);
    try {
      console.log("Calling simulateSIP...");
      const response = await apiClient.simulateSIP(monthlyAmount, returnRate, years);
      console.log("Response simulateSIP:", response);
      setResult(response.projections);
      
      console.log("Calling compareInvestmentProducts...");
      const compareResponse = await apiClient.compareInvestmentProducts(monthlyAmount, years);
      console.log("Response compareInvestmentProducts:", compareResponse);
      setComparison(compareResponse.comparison || []);
    } catch (error: any) {
      console.error("Failed to simulate. Error:", error);
      toast.error('Failed to simulate');
    } finally {
      setLoading(false);
      console.log("Simulation flow finished.");
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Monthly Investment (₹)</label>
          <input
            type="number"
            value={monthlyAmount}
            onChange={(e) => setMonthlyAmount(Number(e.target.value) || 0)}
            min="1000"
            step="1000"
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Expected Return % p.a.</label>
          <input
            type="number"
            value={returnRate}
            onChange={(e) => setReturnRate(Number(e.target.value) || 0)}
            min="1"
            max="50"
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Years</label>
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(Number(e.target.value) || 0)}
            min="1"
            max="50"
            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={handleSimulate}
        disabled={loading || !hydrated}
        className="w-full px-4 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-400"
      >
        {loading ? <Loader className="inline animate-spin mr-2" size={16} /> : 'Simulate SIP'}
      </button>

      {result && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4">Projection Over {years} Years</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={result}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="balance"
                  stroke="#6366f1"
                  name="Final Amount"
                  strokeWidth={2}
                />
                <Line type="monotone" dataKey="totalInvested" stroke="#10b981" name="Amount Invested" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {result.length > 0 && (
              <>
                <div className="bg-indigo-50 dark:bg-indigo-900 p-4 rounded-lg">
                  <div className="text-sm text-slate-600 dark:text-slate-400">Total Invested</div>
                  <div className="text-2xl font-bold">₹{result[result.length - 1].totalInvested.toLocaleString()}</div>
                </div>

                <div className="bg-green-50 dark:bg-green-900 p-4 rounded-lg">
                  <div className="text-sm text-slate-600 dark:text-slate-400">Final Amount</div>
                  <div className="text-2xl font-bold">₹{result[result.length - 1].balance.toLocaleString()}</div>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900 p-4 rounded-lg">
                  <div className="text-sm text-slate-600 dark:text-slate-400">Gains</div>
                  <div className="text-2xl font-bold">₹{result[result.length - 1].gain.toLocaleString()}</div>
                </div>
              </>
            )}
          </div>

          <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-lg">
            <p className="text-sm text-slate-700 dark:text-slate-300">
              💡 This is a simplified projection based on historical averages. Actual returns may vary based on market conditions. 
              Always diversify and invest responsibly.
            </p>
          </div>

          {comparison.length > 0 && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="bg-slate-50 dark:bg-slate-800 px-4 py-3 text-sm font-semibold">Product Comparison (Educational)</div>
              <div className="divide-y divide-slate-200 dark:divide-slate-700">
                {comparison.map((item) => (
                  <div key={item.type} className="grid grid-cols-3 px-4 py-3 text-sm">
                    <div className="font-medium">{item.type}</div>
                    <div>Final: ₹{Number(item.finalAmount || 0).toLocaleString()}</div>
                    <div>Risk: {item.risk}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
