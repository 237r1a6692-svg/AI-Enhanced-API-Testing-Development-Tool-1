import { useState } from 'react';
import { getHistory, clearHistory } from '../../store';
import { HistoryEntry } from '../../types';
import { Trash2, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>(getHistory());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const filteredHistory = filter === 'all' ? history : history.filter(h => {
    if (filter === 'success') return h.response && h.response.status >= 200 && h.response.status < 300;
    if (filter === 'error') return h.response && h.response.status >= 400;
    if (filter === 'failed') return h.error;
    return true;
  });

  const handleClear = () => {
    clearHistory();
    setHistory([]);
  };

  const methodColors: Record<string, string> = {
    GET: 'bg-blue-100 text-blue-700',
    POST: 'bg-emerald-100 text-emerald-700',
    PUT: 'bg-amber-100 text-amber-700',
    DELETE: 'bg-red-100 text-red-700',
    PATCH: 'bg-violet-100 text-violet-700',
    OPTIONS: 'bg-slate-100 text-slate-700',
    HEAD: 'bg-slate-100 text-slate-700',
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Request History</h1>
          <p className="text-slate-500 mt-1">{history.length} requests recorded</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'success', label: 'Success' },
              { key: 'error', label: 'Errors' },
              { key: 'failed', label: 'Failed' },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                  filter === f.key ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleClear}
            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" /> Clear
          </button>
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No requests in history yet.</p>
          <p className="text-sm text-slate-400 mt-1">Your API requests will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredHistory.map(entry => {
            const isExpanded = expandedId === entry.id;
            const statusColor = entry.response
              ? entry.response.status < 300 ? 'bg-emerald-100 text-emerald-700'
              : entry.response.status < 500 ? 'bg-amber-100 text-amber-700'
              : 'bg-red-100 text-red-700'
              : 'bg-slate-100 text-slate-500';
            const statusIcon = entry.response
              ? entry.response.status < 300 ? <CheckCircle className="w-4 h-4 text-emerald-500" />
              : <XCircle className="w-4 h-4 text-red-500" />
              : <AlertTriangle className="w-4 h-4 text-slate-400" />;

            return (
              <div key={entry.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {statusIcon}
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${methodColors[entry.method]}`}>
                      {entry.method}
                    </span>
                    <span className="text-sm text-slate-700 truncate font-mono">{entry.url}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {entry.response && (
                      <>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded ${statusColor}`}>
                          {entry.response.status}
                        </span>
                        <span className="text-xs text-slate-400">{entry.response.time}ms</span>
                      </>
                    )}
                    <span className="text-xs text-slate-400">
                      {new Date(entry.timestamp).toLocaleString()}
                    </span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-200 p-4 bg-slate-50">
                    {entry.error ? (
                      <div className="flex items-start gap-2 text-red-600">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-sm">Error</p>
                          <p className="text-xs font-mono mt-1">{entry.error}</p>
                        </div>
                      </div>
                    ) : entry.response ? (
                      <div>
                        <div className="flex gap-4 mb-3 text-xs text-slate-500">
                          <span>Time: {entry.response.time}ms</span>
                          <span>Size: {new Blob([entry.response.body]).size} B</span>
                        </div>
                        <pre className="text-xs font-mono bg-white border border-slate-200 rounded-lg p-4 overflow-auto max-h-64 whitespace-pre-wrap break-all">
                          {entry.response.body}
                        </pre>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
