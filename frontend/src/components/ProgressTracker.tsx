import { Locale, SSEEvent } from '@/types';
import { getLabel } from '@/i18n/labels';

interface ProgressTrackerProps {
  events: SSEEvent[];
  locale: Locale;
}

export function ProgressTracker({ events, locale }: ProgressTrackerProps) {
  const toolEvents = events.filter(e => e.type === 'tool.started' || e.type === 'tool.completed' || e.type === 'tool.failed');
  
  function getStatusIcon(event: SSEEvent): string {
    if (event.type === 'tool.completed') return '✅';
    if (event.type === 'tool.failed') return '❌';
    if (event.type === 'tool.started') return '⏳';
    return '•';
  }

  function getEventLabel(event: SSEEvent): string {
    const tool = (event.payload as any).tool;
    const key = `tool.started:${tool}`;
    return getLabel(locale, key) || (event.payload as any).summary || key;
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-4">Assessment Progress</h2>
      <div className="space-y-3">
        {events.map((event, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <span className="text-2xl flex-shrink-0">{getStatusIcon(event)}</span>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700">
                {getEventLabel(event)}
              </p>
              <p className="text-xs text-gray-500">
                {new Date(event.ts).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
