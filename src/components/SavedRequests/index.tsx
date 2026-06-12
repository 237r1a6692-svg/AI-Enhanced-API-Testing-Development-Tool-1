import { useState } from 'react';
import { getSavedRequests, deleteSavedRequest } from '../../store';
import { SavedRequest } from '../../types';
import { Trash2, Play, ExternalLink, Tag, Clock } from 'lucide-react';

export default function SavedRequestsPage() {
  const [saved, setSaved] = useState<SavedRequest[]>(getSavedRequests());
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = saved.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    deleteSavedRequest(id);
    setSaved(getSavedRequests());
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
          <h1 className="text-2xl font-bold text-slate-900">Saved Requests</h1>
          <p className="text-slate-500 mt-1">{saved.length} saved requests</p>
        </div>
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
            placeholder="Search requests..."
          />
          <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Tag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">{searchTerm ? 'No matching requests found.' : 'No saved requests yet.'}</p>
          <p className="text-sm text-slate-400 mt-1">Save API requests from the tester to access them later.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(req => (
            <div key={req.id} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`px-2.5 py-1 text-xs font-bold rounded ${methodColors[req.method]}`}>
                    {req.method}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{req.name}</p>
                    <p className="text-xs text-slate-400 font-mono truncate">{req.url}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                  {req.headers.length > 0 && (
                    <span className="text-xs text-slate-400">{req.headers.length} headers</span>
                  )}
                  {req.body && (
                    <span className="text-xs text-slate-400">has body</span>
                  )}
                  <button
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                    title="Send Request"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                  <button
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors"
                    title="Open in Tester"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(req.id)}
                    className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
