'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from './api';

export function useNudgeStream() {
  const [lastNudge, setLastNudge] = useState<any>(null);

  useEffect(() => {
    if (!apiClient.hasToken()) return;

    // A small delay to let auth propagate if needed
    const timeout = setTimeout(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Since EventSource natively doesn't support Authorization headers in standard browsers easily, 
        // we append the token to the URL so the backend can extract it if needed, or we rely on cookies.
        // Wait, standard EventSource cannot send headers. In Express, we can pass ?token=... or use fetch-event-source.
        // Let's use standard EventSource and append token in URL safely over HTTPS (or localhost).
        
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
        const url = `${baseUrl}/transactions/nudges/stream?token=${encodeURIComponent(token)}`;
        
        const eventSource = new EventSource(url);

        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data && data.message && !data.message.includes('Connected')) {
              setLastNudge(data);
              
              // Trigger a rich real-time toast
              if (data.type === 'warning') {
                 toast.error(data.message, { duration: 6000, icon: '⚠️' });
              } else if (data.type === 'info') {
                 toast(data.message, { duration: 5000, icon: '💡' });
              } else {
                 toast.success(data.message, { duration: 4000 });
              }
            }
          } catch (e) {
            console.error('Error parsing SSE data:', e);
          }
        };

        eventSource.onerror = (error) => {
          console.error('SSE connection error:', error);
          eventSource.close();
        };

        return () => {
          eventSource.close();
        };
    }, 1000);

    return () => clearTimeout(timeout);
  }, []);

  return lastNudge;
}
