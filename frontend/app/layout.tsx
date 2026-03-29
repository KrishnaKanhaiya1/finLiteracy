import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Toaster } from 'react-hot-toast';
import { AppBootstrap } from '@/components/AppBootstrap';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>NaviMoney – AI Financial Literacy Coach for Indian Youth</title>
        <meta name="description" content="NaviMoney helps Indian youth build financial literacy, start SIPs, avoid scams, and understand risk with an AI coach in English, Hindi, and Malayalam." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="app-shell">
        <AppBootstrap />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#122034',
              color: '#f8fafc',
              border: '1px solid #29415d',
            },
          }}
        />
        <Navbar />
        <main className="min-h-screen app-backdrop">{children}</main>
        
        {/* Disclaimer Footer */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="text-center">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                ⚠️ <strong>Disclaimer:</strong> NaviMoney is an educational tool only. It does not provide personalized investment advice, guarantee returns, or recommend specific stocks/securities to buy or sell.
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Mutual fund investments are subject to market risks. Read all scheme related documents carefully before investing. Past performance is not indicative of future returns.
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">
                © 2026 NaviMoney. Built with ❤️ for Indian youth.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
