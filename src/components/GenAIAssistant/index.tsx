import { useState } from 'react';
import { generateTestCases, getDebuggingSuggestions, generateSamplePayload, generateEdgeCases } from '../../genai/assistant';
import { GenAITestCase, DebuggingSuggestion, HttpMethod } from '../../types';
import {
  Sparkles, FlaskConical, Bug, Copy, AlertTriangle,
  Info, ChevronDown, ChevronUp, FileCode, Terminal, Zap, Lightbulb
} from 'lucide-react';

export default function GenAIAssistantPage() {
  const [activeTab, setActiveTab] = useState<'generate' | 'debug' | 'payloads' | 'edge'>('generate');
  const [url, setUrl] = useState('https://api.example.com/users');
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [testCases, setTestCases] = useState<GenAITestCase[]>([]);
  const [suggestions, setSuggestions] = useState<DebuggingSuggestion[]>([]);
  const [samplePayload, setSamplePayload] = useState('');
  const [edgeCases, setEdgeCases] = useState<string[]>([]);
  const [generated, setGenerated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [expandedCases, setExpandedCases] = useState<Set<string>>(new Set());

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      if (activeTab === 'generate') {
        setTestCases(generateTestCases(url));
      } else if (activeTab === 'debug') {
        setSuggestions(getDebuggingSuggestions({
          url, method, statusCode: 401,
          responseBody: '{"error": "Unauthorized", "message": "Missing authentication token"}',
          responseHeaders: { 'content-type': 'application/json' },
          requestHeaders: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
          requestBody: method === 'POST' ? '{"key": "value"}' : '',
          responseTime: 150,
        }));
      } else if (activeTab === 'payloads') {
        setSamplePayload(generateSamplePayload(method, url));
      } else if (activeTab === 'edge') {
        setEdgeCases(generateEdgeCases(method, url));
      }
      setGenerated(true);
      setLoading(false);
    }, 600);
  };

  const toggleCase = (name: string) => {
    const next = new Set(expandedCases);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    setExpandedCases(next);
  };

  const categoryColors: Record<string, string> = {
    positive: 'bg-emerald-100 text-emerald-700',
    negative: 'bg-red-100 text-red-700',
    edge: 'bg-amber-100 text-amber-700',
    security: 'bg-purple-100 text-purple-700',
  };

  const suggestionIcons: Record<string, React.ReactNode> = {
    error: <AlertTriangle className="w-4 h-4 text-red-500" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    info: <Info className="w-4 h-4 text-blue-500" />,
  };

  const suggestionColors: Record<string, string> = {
    error: 'border-red-200 bg-red-50',
    warning: 'border-amber-200 bg-amber-50',
    info: 'border-blue-200 bg-blue-50',
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-emerald-500" /> GenAI Assistant
        </h1>
        <p className="text-slate-500 mt-1">AI-powered test case generation and debugging assistance</p>
      </div>

      {/* Input */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">API Endpoint</label>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="https://api.example.com/users"
            />
          </div>
          <div className="w-40">
            <label className="block text-sm font-medium text-slate-700 mb-1">Method</label>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as HttpMethod)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium rounded-lg hover:from-emerald-500 hover:to-teal-500 transition-all flex items-center gap-2 shadow-md shadow-emerald-500/25 disabled:opacity-60"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Zap className="w-5 h-5" />
              )}
              Generate
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 mt-4 pt-4 border-t border-slate-100">
          {[
            { key: 'generate' as const, label: 'Test Cases', icon: <FlaskConical className="w-4 h-4" /> },
            { key: 'debug' as const, label: 'Debugging', icon: <Bug className="w-4 h-4" /> },
            { key: 'payloads' as const, label: 'Sample Payloads', icon: <FileCode className="w-4 h-4" /> },
            { key: 'edge' as const, label: 'Edge Cases', icon: <Terminal className="w-4 h-4" /> },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setGenerated(false); }}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === tab.key
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Generate Test Cases */}
      {activeTab === 'generate' && generated && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FlaskConical className="w-5 h-5 text-emerald-500" />
              Generated Test Cases ({testCases.length})
            </h3>
            <button
              onClick={() => navigator.clipboard.writeText(JSON.stringify(testCases, null, 2))}
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              <Copy className="w-4 h-4" /> Copy All
            </button>
          </div>

          {/* Category Summary */}
          <div className="grid grid-cols-4 gap-3">
            {['positive', 'negative', 'edge', 'security'].map(cat => {
              const count = testCases.filter(tc => tc.category === cat).length;
              return (
                <div key={cat} className={`px-3 py-2 rounded-lg text-center ${categoryColors[cat]}`}>
                  <p className="text-lg font-bold">{count}</p>
                  <p className="text-xs capitalize">{cat}</p>
                </div>
              );
            })}
          </div>

          {testCases.map(tc => (
            <div key={tc.name} className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <button
                onClick={() => toggleCase(tc.name)}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded ${categoryColors[tc.category]}`}>
                    {tc.category}
                  </span>
                  <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                    tc.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                    tc.method === 'POST' ? 'bg-emerald-100 text-emerald-700' :
                    tc.method === 'PUT' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>{tc.method}</span>
                  <span className="text-sm font-medium text-slate-800">{tc.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Expected: {tc.expectedStatus}</span>
                  {expandedCases.has(tc.name) ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {expandedCases.has(tc.name) && (
                <div className="border-t border-slate-200 p-4 bg-slate-50">
                  <p className="text-sm text-slate-600 mb-3">{tc.description}</p>
                  <div className="space-y-2">
                    {tc.headers.length > 0 && (
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Headers</p>
                        <div className="flex flex-wrap gap-1">
                          {tc.headers.map((h, i) => (
                            <span key={i} className="px-2 py-1 bg-slate-200 rounded text-xs font-mono text-slate-700">
                              {h.key}: {h.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {tc.body && (
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Body</p>
                        <pre className="text-xs font-mono bg-white border border-slate-200 rounded p-3 overflow-auto whitespace-pre-wrap break-all">
                          {tc.body}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Debugging Suggestions */}
      {activeTab === 'debug' && generated && (
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Bug className="w-5 h-5 text-red-500" /> AI Debugging Analysis
          </h3>
          {suggestions.map((s, i) => (
            <div key={i} className={`rounded-xl border p-4 ${suggestionColors[s.type]}`}>
              <div className="flex items-start gap-3">
                {suggestionIcons[s.type]}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900">{s.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      s.type === 'error' ? 'bg-red-100 text-red-700' :
                      s.type === 'warning' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>{s.type}</span>
                  </div>
                  <p className="text-sm text-slate-600 mb-3">{s.message}</p>
                  <div className="bg-white/70 rounded-lg p-3 border border-slate-200">
                    <div className="flex items-center gap-1 mb-2">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                      <span className="text-xs font-medium text-slate-700">Solution</span>
                    </div>
                    <pre className="text-xs text-slate-700 whitespace-pre-wrap font-mono">{s.solution}</pre>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Sample Payloads */}
      {activeTab === 'payloads' && generated && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <FileCode className="w-5 h-5 text-blue-500" /> Generated Sample Payload
            </h3>
            <button
              onClick={() => navigator.clipboard.writeText(samplePayload)}
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              <Copy className="w-4 h-4" /> Copy
            </button>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <pre className="text-sm font-mono text-slate-800 bg-slate-50 rounded-lg p-4 overflow-auto whitespace-pre-wrap break-all">
              {samplePayload || 'No payload generated for this method.'}
            </pre>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-2">
            <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900">Tip</p>
              <p className="text-xs text-blue-700 mt-1">
                Modify the payload to match your API's expected schema. Use the edge cases tab to test validation.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Edge Cases */}
      {activeTab === 'edge' && generated && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-amber-500" /> Generated Edge Cases ({edgeCases.length})
            </h3>
            <button
              onClick={() => navigator.clipboard.writeText(edgeCases.join('\n'))}
              className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
            >
              <Copy className="w-4 h-4" /> Copy All
            </button>
          </div>
          <div className="grid gap-2">
            {edgeCases.map((ec, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-sm text-slate-700 font-mono truncate">{ec}</p>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(ec)}
                  className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-amber-900">Edge Case Testing</p>
              <p className="text-xs text-amber-700 mt-1">
                Test these edge cases to ensure your API handles unexpected inputs gracefully. Each case targets a different vulnerability or boundary condition.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!generated && (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">Enter an API endpoint and click Generate to get started.</p>
          <p className="text-sm text-slate-400 mt-1">
            The AI assistant will analyze your endpoint and generate relevant test cases, payloads, and more.
          </p>
        </div>
      )}
    </div>
  );
}
