'use client';

import { useState, useRef, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { Send, AlertTriangle, Mic, MicOff, Volume2, Square } from 'lucide-react';
import toast from 'react-hot-toast';

type ChatRole = 'assistant' | 'user';

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: Date;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;

  const win = window as typeof window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };

  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function getSpeechLocale(language?: string): string {
  if (language === 'hi') return 'hi-IN';
  if (language === 'ml') return 'ml-IN';
  return 'en-IN';
}

export function AICoachChat() {
  const { user } = useAuthStore();
  const guidedPrompts = [
    'Build my first emergency fund',
    'Start my first SIP',
    'Understand this stock/ETF before buying',
    'Check if this offer looks like a scam',
  ];
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m your AI financial coach. How can I help you today? Feel free to ask about budgeting, investing, or how to avoid scams.',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const Recognition = getSpeechRecognitionConstructor();

    if (!Recognition) {
      setSpeechSupported(false);
      recognitionRef.current = null;
      return;
    }

    setSpeechSupported(true);
    const recognition = new Recognition();
    recognition.lang = getSpeechLocale(user?.language);
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInputValue(transcript.trim());
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast.error('Voice input failed. Please try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, [user?.language]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLocale(user?.language);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) {
      toast.error('Voice input is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      recognitionRef.current.lang = getSpeechLocale(user?.language);
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      toast.error('Microphone could not be started.');
    }
  };

  const handleSendMessage = async (contentOverride?: string) => {
    const contentToSend = (contentOverride ?? inputValue).trim();
    if (!contentToSend || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user' as const,
      content: contentToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    try {
      const response = await apiClient.chat(contentToSend, user?.language || 'en');
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant' as const,
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (ttsEnabled) {
        speakText(response.response);
      }
    } catch (error: any) {
      toast.error('Failed to get response from coach');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
      <div className="border-b border-slate-200 dark:border-slate-700 p-3">
        <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
          Education only. NaviMoney avoids guaranteed-return promises and specific stock buy/sell calls.
        </p>
        <div className="flex flex-wrap gap-2">
          {guidedPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSendMessage(prompt)}
              className="rounded-full border border-slate-300 px-3 py-1 text-xs hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-br-none'
                  : 'bg-slate-100 dark:bg-slate-700 rounded-bl-none'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <span className="text-xs opacity-70 mt-1 block">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              {message.role === 'assistant' && (
                <div className="mt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => speakText(message.content)}
                    className="text-xs inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 hover:bg-slate-200 dark:border-slate-500 dark:hover:bg-slate-600"
                  >
                    <Volume2 size={14} />
                    Read aloud
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-100 dark:bg-slate-700 px-4 py-2 rounded-lg">
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-slate-200 dark:border-slate-700 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Ask me anything about finance..."
            className="flex-1 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={loading}
          />

          {speechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              className={`px-3 py-2 rounded-lg border ${isListening ? 'bg-red-100 border-red-300 text-red-700 dark:bg-red-900 dark:border-red-700' : 'bg-white border-slate-300 text-slate-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200'}`}
              title={isListening ? 'Stop listening' : 'Start voice input'}
              disabled={loading}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}

          <button
            type="button"
            onClick={() => setTtsEnabled((prev) => !prev)}
            className={`px-3 py-2 rounded-lg border ${ttsEnabled ? 'bg-emerald-100 border-emerald-300 text-emerald-700 dark:bg-emerald-900 dark:border-emerald-700' : 'bg-white border-slate-300 text-slate-500 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-300'}`}
            title={ttsEnabled ? 'Disable voice playback' : 'Enable voice playback'}
          >
            <Volume2 size={18} />
          </button>

          {isSpeaking && (
            <button
              type="button"
              onClick={stopSpeaking}
              className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200"
              title="Stop voice playback"
            >
              <Square size={16} />
            </button>
          )}

          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputValue.trim()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-400 flex items-center gap-2"
          >
            <Send size={18} />
          </button>
        </div>

        {!speechSupported && (
          <p className="mt-2 text-xs text-slate-500">
            Voice input is not supported in this browser. Try Chrome or Edge.
          </p>
        )}
      </div>
    </div>
  );
}

export function ScamDetector() {
  const { user } = useAuthStore();
  const [input, setInput] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await apiClient.analyzeScam(input, user?.language || 'en');
      setAnalysis(response.analysis);
    } catch (error: any) {
      toast.error('Failed to analyze');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-slate-200 dark:border-slate-700 space-y-4">
      <h3 className="text-lg font-semibold flex items-center gap-2">
        <AlertTriangle className="text-red-600" />
        Scam Detection Analyzer
      </h3>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Paste a suspicious offer, investment tip, or financial message here..."
        className="w-full px-4 py-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-red-500 min-h-24"
      />

      <button
        onClick={handleAnalyze}
        disabled={loading || !input.trim()}
        className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-slate-400"
      >
        {loading ? 'Analyzing...' : 'Analyze'}
      </button>

      <p className="text-xs text-slate-500">
        Tip: Paste exact message text from WhatsApp/Telegram groups for better red-flag detection.
      </p>

      {analysis && (
        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-700">
          <div className={`p-4 rounded-lg ${analysis.isScam ? 'bg-red-50 dark:bg-red-900' : 'bg-green-50 dark:bg-green-900'}`}>
            <div className="font-semibold mb-2">
              {analysis.isScam ? '⚠️ This looks like a scam!' : '✅ This seems relatively safe'}
            </div>
            <div className="text-sm">Risk Score: {analysis.riskScore}/100</div>
          </div>

          {analysis.redFlags && analysis.redFlags.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Red Flags Detected:</h4>
              <ul className="space-y-2">
                {analysis.redFlags.map((flag: string, index: number) => (
                  <li key={index} className="flex gap-2 text-sm">
                    <span className="text-red-600">•</span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg text-sm">
            <p className="font-semibold mb-2">💡 Expert Explanation:</p>
            <p>{analysis.explanation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
