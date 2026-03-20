import { useState } from 'react';
import { Locale } from '@/types';
import { getLabel } from '@/i18n/labels';

interface ChatWindowProps {
  locale: Locale;
  onSubmit: (message: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function ChatWindow({ locale, onSubmit, isLoading, error }: ChatWindowProps) {
  const [input, setInput] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input);
      setInput('');
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
            {getLabel(locale, 'title')}
          </label>
          <textarea
            id="message"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={getLabel(locale, 'placeholder')}
            disabled={isLoading}
            rows={6}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
          />
        </div>

        {error && (
          <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? 'Processing...' : getLabel(locale, 'send')}
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={isLoading}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 disabled:bg-gray-100 transition-colors"
          >
            {getLabel(locale, 'clear')}
          </button>
        </div>
      </form>
    </div>
  );
}
