'use client';

import { useState, useRef, useEffect } from 'react';
import { Locale, ChatRequest, SSEEvent, FeasibilityBrief } from '@/types';
import { ChatWindow } from '@/components/ChatWindow';
import { ProgressTracker } from '@/components/ProgressTracker';
import { FeasibilityBriefCard } from '@/components/FeasibilityBriefCard';
import { getLabel } from '@/i18n/labels';

export default function Home() {
  const [locale, setLocale] = useState<Locale>('en-US');
  const [isLoading, setIsLoading] = useState(false);
  const [events, setEvents] = useState<SSEEvent[]>([]);
  const [brief, setBrief] = useState<FeasibilityBrief | null>(null);
  const [error, setError] = useState<string | null>(null);
  const eventQueueRef = useRef<SSEEvent[]>([]);

  async function handleChat(message: string) {
    setIsLoading(true);
    setError(null);
    setEvents([]);
    eventQueueRef.current = [];
    setBrief(null);

    const chatRequest: ChatRequest = {
      locale,
      message,
      client: {
        session_id: `session_${Date.now()}`,
      },
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chatRequest),
      });

      if (!response.ok || !response.body) {
        let errorMsg = 'Network error';
        try {
          const errorData = await response.json();
          if (errorData.error) errorMsg = errorData.error;
        } catch (e) {
          // Ignore json parse errors
        }
        throw new Error(errorMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6)) as SSEEvent;
              eventQueueRef.current.push(event);
              setEvents([...eventQueueRef.current]);

              // Extract brief from brief.generated event
              if (event.type === 'brief.generated') {
                setBrief((event.payload as any).brief);
              }
            } catch (parseError) {
              console.error('Failed to parse SSE event:', parseError);
            }
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {getLabel(locale, 'title')}
          </h1>
          <p className="text-lg text-gray-600 mb-4">
            {getLabel(locale, 'subtitle')}
          </p>

          {/* Locale Toggle */}
          <div className="flex justify-center gap-2 mb-6">
            {(['en-US', 'nl-NL'] as Locale[]).map(l => (
              <button
                key={l}
                onClick={() => setLocale(l)}
                className={`px-4 py-2 rounded font-medium transition-colors ${
                  locale === l
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {l === 'en-US' ? 'English' : 'Nederlands'}
              </button>
            ))}
          </div>
        </div>

        {/* Main Layout: Chat + Progress + Brief */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Chat Input */}
          <div className="lg:col-span-1">
            <ChatWindow
              locale={locale}
              onSubmit={handleChat}
              isLoading={isLoading}
              error={error}
            />
          </div>

          {/* Center + Right: Progress + Brief */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Tracker */}
            {events.length > 0 && (
              <ProgressTracker events={events} locale={locale} />
            )}

            {/* Feasibility Brief Card */}
            {brief && (
              <FeasibilityBriefCard brief={brief} locale={locale} />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
