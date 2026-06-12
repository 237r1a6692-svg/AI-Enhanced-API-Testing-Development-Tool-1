import React, { useState, useCallback } from 'react';
import { HttpMethod, RequestHeader, ApiResponse } from '../../types';
import { addHistoryEntry, getEnvironments, saveRequest, getDefaultEnvironment } from '../../store';
import { predictAPIResponse } from '../../ml/randomForest';
import { getDebuggingSuggestions } from '../../genai/assistant';
import {
  Send, Plus, Trash2, Copy, Eye, EyeOff, Loader2,
  AlertCircle, CheckCircle, Clock, Globe, Bookmark, Brain
} from 'lucide-react';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'];
const METHOD_COLORS: Record<HttpMethod, string> = {
  GET: 'bg-blue-100 text-blue-700',
  POST: 'bg-emerald-100 text-emerald-700',
  PUT: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-red-100 text-red-700',
  PATCH: 'bg-violet-100 text-violet-700',
  OPTIONS: 'bg-slate-100 text-slate-700',
  HEAD: 'bg-slate-100 text-slate-700',
};

export default function APITester() {
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts');
  const [headers, setHeaders] = useState<RequestHeader[]>([
    { key: 'Content-Type', value: 'application/json', enabled: true },
  ]);
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPrediction, setShowPrediction] = useState(false);
  const [activeTab, setActiveTab] = useState<'headers' | 'body' | 'response'>('headers');
  const [showBody, setShowBody] = useState(false);
  const [selectedEnv, setSelectedEnv] = useState('');
  const [requestName, setRequestName] = useState('');
  const [saveModal, setSaveModal] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const [debugSuggestions, setDebugSuggestions] = useState<any[]>([]);

  const environments = getEnvironments();
  const defaultEnv = getDefaultEnvironment();

  React.useEffect(() => {
    if (!selectedEnv && defaultEnv) {
      setSelectedEnv(defaultEnv.id);
      setUrl(defaultEnv.baseUrl + '/posts');
    }
  }, [defaultEnv, selectedEnv]);

  const addHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const removeHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const updateHeader = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const newHeaders = [...headers];
    newHeaders[index] = { ...newHeaders[index], [field]: value };
    setHeaders(newHeaders);
  };

  const runPrediction = useCallback(() => {
    const enabledHeaders = headers.filter(h => h.enabled);
    const hasAuth = enabledHeaders.some(h => h.key.toLowerCase() === 'authorization');
    const hasContentType = enabledHeaders.some(h => h.key.toLowerCase() === 'content-type');

    const features = {
      apiEndpointType: url.split('/').pop() || 'unknown',
      requestMethod: method,
      payloadSize: body ? body.length : 0,
      headerCompleteness: enabledHeaders.length / Math.max(headers.length, 1),
      historicalSuccessRate: 0.85,
      responseTimePattern: 200,
      hasAuthentication: hasAuth,
      hasContentType: hasContentType,
      isComplexEndpoint: url.split('/').length > 5,
    };

    const pred = predictAPIResponse(features);
    setPrediction(pred);
    setShowPrediction(true);
  }, [url, method, headers, body]);

  const sendRequest = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setDebugSuggestions([]);
    setShowPrediction(false);
    setPrediction(null);
    const startTime = Date.now();

    try {
      const activeHeaders: Record<string, string> = {};
      headers.filter(h => h.enabled).forEach(h => {
        if (h.key) activeHeaders[h.key] = h.value;
      });

      const options: RequestInit = {
        method,
        headers: activeHeaders,
      };

      if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
        options.body = body;
      }

      const res = await fetch(url, options);
      const elapsed = Date.now() - startTime;

      let responseText = '';
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('json')) {
        const json = await res.json();
        responseText = JSON.stringify(json, null, 2);
      } else {
        responseText = await res.text();
      }

      const headersObj: Record<string, string> = {};
      res.headers.forEach((v, k) => { headersObj[k] = v; });

      const apiResponse: ApiResponse = {
        status: res.status,
        statusText: res.statusText,
        headers: headersObj,
        body: responseText,
        time: elapsed,
        size: new Blob([responseText]).size,
        timestamp: Date.now(),
      };

      // Run ML prediction
      const enabledHeaders = headers.filter(h => h.enabled);
      const hasAuth = enabledHeaders.some(h => h.key.toLowerCase() === 'authorization');
      const hasContentType = enabledHeaders.some(h => h.key.toLowerCase() === 'content-type');

      const features = {
        apiEndpointType: url.split('/').pop() || 'unknown',
        requestMethod: method,
        payloadSize: body ? body.length : 0,
        headerCompleteness: enabledHeaders.length / Math.max(headers.length, 1),
        historicalSuccessRate: 0.85,
        responseTimePattern: elapsed,
        hasAuthentication: hasAuth,
        hasContentType: hasContentType,
        isComplexEndpoint: url.split('/').length > 5,
      };

      apiResponse.prediction = predictAPIResponse(features);
      setPrediction(apiResponse.prediction);
      setShowPrediction(true);

      setResponse(apiResponse);
      setActiveTab('response');

      // Debug suggestions
      if (res.status >= 400) {
        const suggestions = getDebuggingSuggestions({
          url, method, statusCode: res.status,
          responseBody: responseText, responseHeaders: headersObj,
          requestHeaders: headers, requestBody: body, responseTime: elapsed,
        });
        setDebugSuggestions(suggestions);
      }

      // Add to history
      addHistoryEntry({
        id: Math.random().toString(36).substring(2, 11),
        url, method, response: apiResponse, error: null,
        timestamp: Date.now(), environment: selectedEnv,
      });
    } catch (err: any) {
      const elapsed = Date.now() - startTime;
      const errMsg = err.message || 'Network Error';
      setError(errMsg);

      const suggestions = getDebuggingSuggestions({
        url, method, statusCode: 0,
        responseBody: '', responseHeaders: {},
        requestHeaders: headers, requestBody: body,
        responseTime: elapsed, errorMessage: errMsg,
      });
      setDebugSuggestions(suggestions);

      addHistoryEntry({
        id: Math.random().toString(36).substring(2, 11),
        url, method, response: null, error: errMsg,
        timestamp: Date.now(), environment: selectedEnv,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    const name = requestName || `${method} ${url}`;
    saveRequest({
      id: Math.random().toString(36).substring(2, 11),
      name, url, method, headers, body,
      environment: selectedEnv,
      createdAt: Date.now(),
      tags: [],
    });
    setSaveModal(false);
    setRequestName('');
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="p-6 space-y-4">
      {/* URL Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-400" />
            <select
              value={selectedEnv}
              onChange={e => {
                setSelectedEnv(e.target.value);
                const env = environments.find(en => en.id === e.target.value);
                if (env) setUrl(env.baseUrl + '/posts');
              }}
              className="bg-slate-100 border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {environments.map(env => (
                <option key={env.id} value={env.id}>{env.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 flex-1">
            <select
              value={method}
              onChange={e => setMethod(e.target.value as HttpMethod)}
              className={`px-3 py-2 text-sm font-bold rounded-lg border-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${METHOD_COLORS[method]}`}
            >
              {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              placeholder="Enter API URL..."
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={runPrediction}
              className="px-3 py-2 bg-violet-100 text-violet-700 text-sm font-medium rounded-lg hover:bg-violet-200 transition-colors flex items-center gap-1.5"
              title="Run ML Prediction"
            >
              <Brain className="w-4 h-4" />
              <span className="hidden sm:inline">Predict</span>
            </button>
            <button
              onClick={() => setSaveModal(true)}
              className="px-3 py-2 bg-slate-100 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-1.5"
            >
              <Bookmark className="w-4 h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              onClick={sendRequest}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:from-indigo-500 hover:to-violet-500 transition-all flex items-center gap-2 shadow-md shadow-indigo-500/25 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Send
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-t border-slate-100 pt-3">
          {(['headers', 'body'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab === 'headers' ? `Headers (${headers.length})` : tab.charAt(0).toUpperCase() + tab.slice(1) + (['POST', 'PUT', 'PATCH'].includes(method) ? '' : ' (read-only)')}
            </button>
          ))}
          {response && (
            <button
              onClick={() => setActiveTab('response')}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                activeTab === 'response' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              Response
            </button>
          )}
          {debugSuggestions.length > 0 && (
            <button
              onClick={() => setActiveTab('response')}
              className="px-4 py-1.5 text-sm font-medium rounded-lg bg-red-100 text-red-700"
            >
              Debug ({debugSuggestions.length})
            </button>
          )}
        </div>
      </div>

      {/* Headers Tab */}
      {activeTab === 'headers' && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700">Request Headers</h3>
            <button onClick={addHeader} className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
              <Plus className="w-4 h-4" /> Add Header
            </button>
          </div>
          <div className="space-y-2">
            {headers.map((header, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={header.enabled}
                  onChange={e => updateHeader(i, 'enabled', e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={header.key}
                  onChange={e => updateHeader(i, 'key', e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Header name"
                />
                <input
                  type="text"
                  value={header.value}
                  onChange={e => updateHeader(i, 'value', e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Value"
                />
                <button onClick={() => removeHeader(i)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Body Tab */}
      {activeTab === 'body' && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700">Request Body</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setShowBody(!showBody)}
                className="text-xs text-slate-500 hover:text-slate-700"
              >
                {showBody ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  try {
                    const formatted = JSON.stringify(JSON.parse(body), null, 2);
                    setBody(formatted);
                  } catch {}
                }}
                className="text-xs text-indigo-600 hover:text-indigo-700"
              >
                Format JSON
              </button>
            </div>
          </div>
          {['POST', 'PUT', 'PATCH'].includes(method) ? (
            <textarea
              value={body}
              onChange={e => setBody(e.target.value)}
              className={`w-full h-64 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none ${showBody ? 'blur-sm select-none' : ''}`}
              placeholder='{ "key": "value" }'
            />
          ) : (
            <div className="h-32 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-center text-slate-400 text-sm">
              {method} requests typically don't have a body
            </div>
          )}
        </div>
      )}

      {/* Response Tab */}
      {activeTab === 'response' && response && (
        <div className="space-y-4">
          {/* ML Prediction */}
          {showPrediction && prediction && (
            <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-5 h-5 text-violet-600" />
                <h3 className="font-semibold text-violet-900">ML Prediction Result</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white rounded-lg p-3 border border-violet-100">
                  <p className="text-xs text-violet-500 mb-1">Prediction</p>
                  <p className={`text-sm font-bold ${
                    prediction.category.includes('Success') ? 'text-emerald-600' :
                    prediction.category.includes('Client') ? 'text-amber-600' :
                    prediction.category.includes('Server') ? 'text-red-600' :
                    'text-red-700'
                  }`}>{prediction.category}</p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-violet-100">
                  <p className="text-xs text-violet-500 mb-1">Confidence</p>
                  <p className="text-sm font-bold text-violet-700">{prediction.confidence}%</p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-violet-100">
                  <p className="text-xs text-violet-500 mb-1">Actual Status</p>
                  <p className="text-sm font-bold text-slate-800">{response.status}</p>
                </div>
                <div className="bg-white rounded-lg p-3 border border-violet-100">
                  <p className="text-xs text-violet-500 mb-1">Match</p>
                  <p className={`text-sm font-bold ${
                    (prediction.category.includes('Success') && response.status < 300) ||
                    (prediction.category.includes('Client') && response.status >= 400 && response.status < 500) ||
                    (prediction.category.includes('Server') && response.status >= 500)
                      ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {(prediction.category.includes('Success') && response.status < 300) ||
                    (prediction.category.includes('Client') && response.status >= 400 && response.status < 500) ||
                    (prediction.category.includes('Server') && response.status >= 500)
                      ? 'Correct' : 'Mismatch'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Debug Suggestions */}
          {debugSuggestions.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" /> AI Debugging Suggestions
              </h3>
              {debugSuggestions.map((s, i) => (
                <div key={i} className={`rounded-lg p-4 border ${
                  s.type === 'error' ? 'bg-red-50 border-red-200' :
                  s.type === 'warning' ? 'bg-amber-50 border-amber-200' :
                  'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-center gap-2 mb-1">
                    {s.type === 'error' ? <AlertCircle className="w-4 h-4 text-red-500" /> :
                     s.type === 'warning' ? <AlertCircle className="w-4 h-4 text-amber-500" /> :
                     <CheckCircle className="w-4 h-4 text-blue-500" />}
                    <span className="font-medium text-sm text-slate-800">{s.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 mb-2">{s.message}</p>
                  <pre className="text-xs text-slate-700 bg-white/60 rounded p-3 whitespace-pre-wrap font-mono">{s.solution}</pre>
                </div>
              ))}
            </div>
          )}

          {/* Response Details */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 text-xs font-bold rounded-md ${
                  response.status < 300 ? 'bg-emerald-100 text-emerald-700' :
                  response.status < 500 ? 'bg-amber-100 text-amber-700' :
                  'bg-red-100 text-red-700'
                }`}>{response.status} {response.statusText}</span>
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {response.time}ms
                </span>
                <span className="text-xs text-slate-500">{formatSize(response.size)}</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard.writeText(response.body)}
                  className="p-1.5 rounded hover:bg-slate-200 text-slate-500 transition-colors"
                  title="Copy"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4">
              <pre className="text-xs font-mono text-slate-800 bg-slate-50 rounded-lg p-4 overflow-auto max-h-96 whitespace-pre-wrap break-all">
                {response.body}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
            <AlertCircle className="w-5 h-5" />
            Request Failed
          </div>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Save Modal */}
      {saveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Save Request</h3>
            <input
              type="text"
              value={requestName}
              onChange={e => setRequestName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Request name (optional)"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setSaveModal(false)}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-500 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
