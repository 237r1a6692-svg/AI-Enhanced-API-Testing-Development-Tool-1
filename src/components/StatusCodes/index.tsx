import { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, ArrowRight, RotateCcw, Search } from 'lucide-react';

interface StatusCode {
  code: number;
  name: string;
  category: 'success' | 'redirect' | 'client' | 'server';
  description: string;
  commonCauses: string[];
}

const STATUS_CODES: StatusCode[] = [
  // 2xx Success
  { code: 200, name: 'OK', category: 'success', description: 'The request succeeded.', commonCauses: ['Standard response for successful GET, PUT, PATCH requests'] },
  { code: 201, name: 'Created', category: 'success', description: 'A new resource was successfully created.', commonCauses: ['Successful POST request that creates a resource'] },
  { code: 202, name: 'Accepted', category: 'success', description: 'The request has been accepted for processing.', commonCauses: ['Async operations, batch processing requests'] },
  { code: 204, name: 'No Content', category: 'success', description: 'The server successfully processed the request but is not returning content.', commonCauses: ['Successful DELETE request, successful PUT with no response body'] },

  // 3xx Redirect
  { code: 301, name: 'Moved Permanently', category: 'redirect', description: 'The resource has been permanently moved to a new URL.', commonCauses: ['URL restructuring, domain migration'] },
  { code: 302, name: 'Found', category: 'redirect', description: 'The resource is temporarily at a different URL.', commonCauses: ['Temporary redirect, maintenance page'] },
  { code: 304, name: 'Not Modified', category: 'redirect', description: 'The resource has not been modified since the last request.', commonCauses: ['Cached responses, conditional GET requests'] },

  // 4xx Client Errors
  { code: 400, name: 'Bad Request', category: 'client', description: 'The server cannot process the request due to client error.', commonCauses: ['Malformed JSON, missing required fields, invalid data types'] },
  { code: 401, name: 'Unauthorized', category: 'client', description: 'Authentication is required and has not been provided.', commonCauses: ['Missing Authorization header, expired token, invalid API key'] },
  { code: 403, name: 'Forbidden', category: 'client', description: 'The server understood the request but refuses to authorize it.', commonCauses: ['Insufficient permissions, IP blocked, wrong API scope'] },
  { code: 404, name: 'Not Found', category: 'client', description: 'The requested resource could not be found.', commonCauses: ['Wrong URL, deleted resource, incorrect ID'] },
  { code: 405, name: 'Method Not Allowed', category: 'client', description: 'The HTTP method is not supported for this endpoint.', commonCauses: ['Using POST on a GET-only endpoint, wrong method'] },
  { code: 408, name: 'Request Timeout', category: 'client', description: 'The server timed out waiting for the request.', commonCauses: ['Slow client, network issues, large uploads'] },
  { code: 409, name: 'Conflict', category: 'client', description: 'The request conflicts with the current state of the server.', commonCauses: ['Duplicate entry, version conflict, race condition'] },
  { code: 413, name: 'Payload Too Large', category: 'client', description: 'The request body is larger than the server is willing to process.', commonCauses: ['File exceeds size limit, oversized JSON body'] },
  { code: 415, name: 'Unsupported Media Type', category: 'client', description: 'The server does not support the request media type.', commonCauses: ['Missing Content-Type header, wrong format (XML vs JSON)'] },
  { code: 422, name: 'Unprocessable Entity', category: 'client', description: 'The request is well-formed but contains semantic errors.', commonCauses: ['Validation failures, business rule violations'] },
  { code: 429, name: 'Too Many Requests', category: 'client', description: 'The user has sent too many requests in a given time.', commonCauses: ['Rate limit exceeded, API quota reached'] },

  // 5xx Server Errors
  { code: 500, name: 'Internal Server Error', category: 'server', description: 'An unexpected error occurred on the server.', commonCauses: ['Unhandled exceptions, database errors, code bugs'] },
  { code: 502, name: 'Bad Gateway', category: 'server', description: 'The server received an invalid response from an upstream server.', commonCauses: ['Proxy issues, backend service down, load balancer problems'] },
  { code: 503, name: 'Service Unavailable', category: 'server', description: 'The server is temporarily unable to handle the request.', commonCauses: ['Maintenance, server overload, deployment in progress'] },
  { code: 504, name: 'Gateway Timeout', category: 'server', description: 'The server did not receive a timely response from upstream.', commonCauses: ['Slow backend, long-running query, timeout settings too low'] },
];

const categoryConfig = {
  success: { label: '2xx Success', icon: <CheckCircle className="w-5 h-5 text-emerald-500" />, bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700' },
  redirect: { label: '3xx Redirect', icon: <ArrowRight className="w-5 h-5 text-blue-500" />, bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', badge: 'bg-blue-100 text-blue-700' },
  client: { label: '4xx Client Error', icon: <AlertTriangle className="w-5 h-5 text-amber-500" />, bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700' },
  server: { label: '5xx Server Error', icon: <XCircle className="w-5 h-5 text-red-500" />, bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', badge: 'bg-red-100 text-red-700' },
};

export default function StatusCodesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedCode, setExpandedCode] = useState<number | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const filtered = STATUS_CODES.filter(sc => {
    const matchesSearch = searchTerm === '' ||
      sc.code.toString().includes(searchTerm) ||
      sc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || sc.category === filter;
    return matchesSearch && matchesFilter;
  });

  const groupedByCategory: Record<string, StatusCode[]> = {};
  filtered.forEach(sc => {
    if (!groupedByCategory[sc.category]) groupedByCategory[sc.category] = [];
    groupedByCategory[sc.category].push(sc);
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">HTTP Status Codes</h1>
        <p className="text-slate-500 mt-1">Complete reference guide for API response codes</p>
      </div>

      {/* Search & Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Search status codes..."
          />
        </div>
        <div className="flex gap-1">
          {['all', 'success', 'redirect', 'client', 'server'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                filter === f ? 'bg-indigo-100 text-indigo-700 font-medium' : 'text-slate-500 hover:bg-slate-100'
              }`}
            >
              {f === 'all' ? 'All' : categoryConfig[f as keyof typeof categoryConfig]?.label || f}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Summary Cards */}
      {(filter === 'all' || filter === 'success') && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            {categoryConfig.success.icon}
            <h3 className="font-semibold text-slate-900">Success Responses (2xx)</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {STATUS_CODES.filter(sc => sc.category === 'success').map(sc => (
              <button
                key={sc.code}
                onClick={() => setExpandedCode(expandedCode === sc.code ? null : sc.code)}
                className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-center hover:bg-emerald-100 transition-colors"
              >
                <p className="text-lg font-bold text-emerald-700">{sc.code}</p>
                <p className="text-xs text-emerald-600">{sc.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {(filter === 'all' || filter === 'client') && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            {categoryConfig.client.icon}
            <h3 className="font-semibold text-slate-900">Client Errors (4xx)</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {STATUS_CODES.filter(sc => sc.category === 'client').map(sc => (
              <button
                key={sc.code}
                onClick={() => setExpandedCode(expandedCode === sc.code ? null : sc.code)}
                className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-center hover:bg-amber-100 transition-colors"
              >
                <p className="text-lg font-bold text-amber-700">{sc.code}</p>
                <p className="text-xs text-amber-600">{sc.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {(filter === 'all' || filter === 'server') && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            {categoryConfig.server.icon}
            <h3 className="font-semibold text-slate-900">Server Errors (5xx)</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {STATUS_CODES.filter(sc => sc.category === 'server').map(sc => (
              <button
                key={sc.code}
                onClick={() => setExpandedCode(expandedCode === sc.code ? null : sc.code)}
                className="p-3 rounded-lg bg-red-50 border border-red-200 text-center hover:bg-red-100 transition-colors"
              >
                <p className="text-lg font-bold text-red-700">{sc.code}</p>
                <p className="text-xs text-red-600">{sc.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Detailed View */}
      {expandedCode && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          {(() => {
            const sc = STATUS_CODES.find(s => s.code === expandedCode);
            if (!sc) return null;
            const config = categoryConfig[sc.category];
            return (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`text-3xl font-bold ${config.text}`}>{sc.code}</span>
                  <div>
                    <p className="text-xl font-semibold text-slate-900">{sc.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${config.badge}`}>{config.label}</span>
                  </div>
                </div>
                <p className="text-slate-600 mb-4">{sc.description}</p>
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4" /> Common Causes
                  </h4>
                  <div className="space-y-1">
                    {sc.commonCauses.map((cause, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded bg-slate-50">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                        <span className="text-sm text-slate-600">{cause}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Full Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Code</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Name</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Category</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Description</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(sc => {
              const config = categoryConfig[sc.category];
              return (
                <tr
                  key={sc.code}
                  className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  onClick={() => setExpandedCode(expandedCode === sc.code ? null : sc.code)}
                >
                  <td className="px-4 py-3 font-bold font-mono text-slate-900">{sc.code}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{sc.name}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${config.badge}`}>
                      {config.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{sc.description}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
