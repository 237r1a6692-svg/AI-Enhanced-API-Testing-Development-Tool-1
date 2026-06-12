import { useState } from 'react';
import { predictAPIResponse, evaluateModel, getTrainingData, retrainModel } from '../../ml/randomForest';
import { MLPrediction, HttpMethod } from '../../types';
import {
  Brain, BarChart3, RefreshCw, Activity, Shield, Zap,
  ArrowRight, CheckCircle, XCircle, AlertCircle, Database
} from 'lucide-react';

export default function MLPredictorPage() {
  const [prediction, setPrediction] = useState<MLPrediction | null>(null);
  const [url, setUrl] = useState('https://api.example.com/users');
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [body, setBody] = useState('');
  const [headers, setHeaders] = useState('Content-Type: application/json\nAuthorization: Bearer <token>');
  const [metrics, setMetrics] = useState(evaluateModel());
  const [showMetrics, setShowMetrics] = useState(false);

  const runPrediction = () => {
    const headerLines = headers.split('\n').filter(l => l.trim());
    const hasAuth = headerLines.some(l => l.toLowerCase().includes('authorization'));
    const hasContentType = headerLines.some(l => l.toLowerCase().includes('content-type'));

    const features = {
      apiEndpointType: url.split('/').pop() || 'unknown',
      requestMethod: method,
      payloadSize: body ? body.length : 0,
      headerCompleteness: headerLines.length > 0 ? Math.min(headerLines.length / 5, 1) : 0,
      historicalSuccessRate: 0.85,
      responseTimePattern: 200,
      hasAuthentication: hasAuth,
      hasContentType: hasContentType,
      isComplexEndpoint: url.split('/').length > 5,
    };

    const pred = predictAPIResponse(features);
    setPrediction(pred);
  };

  const handleRetrain = () => {
    const newMetrics = retrainModel();
    setMetrics(newMetrics);
  };

  const trainingData = getTrainingData();
  const categoryCounts: Record<string, number> = {};
  trainingData.forEach(d => {
    categoryCounts[d.label] = (categoryCounts[d.label] || 0) + 1;
  });

  const categoryColor: Record<string, string> = {
    'Success (2xx)': 'text-emerald-600',
    'Client Error (4xx)': 'text-amber-600',
    'Server Error (5xx)': 'text-red-600',
    'Timeout/Failure': 'text-red-700',
  };

  const categoryBg: Record<string, string> = {
    'Success (2xx)': 'bg-emerald-100',
    'Client Error (4xx)': 'bg-amber-100',
    'Server Error (5xx)': 'bg-red-100',
    'Timeout/Failure': 'bg-red-200',
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Brain className="w-7 h-7 text-violet-600" /> ML Response Predictor
          </h1>
          <p className="text-slate-500 mt-1">Random Forest Classifier for API response behavior prediction</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMetrics(!showMetrics)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition-colors"
          >
            <BarChart3 className="w-4 h-4" /> Model Metrics
          </button>
          <button
            onClick={handleRetrain}
            className="flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-700 text-sm font-medium rounded-lg hover:bg-violet-200 transition-colors"
          >
            <RefreshCw className="w-4 h-4" /> Retrain Model
          </button>
        </div>
      </div>

      {/* Model Metrics */}
      {showMetrics && (
        <div className="bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-200 rounded-xl p-5">
          <h3 className="font-semibold text-violet-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" /> Model Performance Metrics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Accuracy', value: metrics.accuracy, color: 'text-emerald-600' },
              { label: 'Precision', value: metrics.precision, color: 'text-blue-600' },
              { label: 'Recall', value: metrics.recall, color: 'text-violet-600' },
              { label: 'F1 Score', value: metrics.f1, color: 'text-amber-600' },
            ].map(m => (
              <div key={m.label} className="bg-white rounded-lg p-4 border border-violet-100 text-center">
                <p className={`text-3xl font-bold ${m.color}`}>{m.value}%</p>
                <p className="text-xs text-slate-500 mt-1">{m.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-white rounded-lg p-4 border border-violet-100">
            <p className="text-xs font-semibold text-slate-700 mb-3">Confusion Matrix</p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-500">
                    <th className="p-2 text-left">Actual \ Predicted</th>
                    {Object.keys(metrics.confusionMatrix).map(cls => (
                      <th key={cls} className="p-2 text-center">{cls.split(' ')[0]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(metrics.confusionMatrix).map(([actual, row]) => (
                    <tr key={actual} className="border-t border-slate-100">
                      <td className="p-2 font-medium text-slate-700">{actual.split(' ')[0]}</td>
                      {Object.entries(row).map(([pred, count]) => (
                        <td key={pred} className={`p-2 text-center font-mono ${actual === pred ? 'text-emerald-600 font-bold' : 'text-red-500'}`}>
                          {count}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Training Data Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-500" /> Training Data Distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([label, count]) => (
              <div key={label} className="flex items-center gap-3">
                <span className={`px-2 py-0.5 text-xs font-medium rounded ${categoryBg[label] || 'bg-slate-100'} ${categoryColor[label] || 'text-slate-600'}`}>
                  {label}
                </span>
                <div className="flex-1 bg-slate-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      label.includes('Success') ? 'bg-emerald-500' :
                      label.includes('Client') ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${(count / trainingData.length) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 font-mono">{count} samples</span>
              </div>
            ))}
            <p className="text-xs text-slate-400 mt-2">Total: {trainingData.length} training samples</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" /> Features Used
          </h3>
          <div className="space-y-2">
            {[
              { name: 'API Endpoint Type', desc: 'Extracted from URL path' },
              { name: 'Request Method', desc: 'GET, POST, PUT, DELETE, etc.' },
              { name: 'Payload Size', desc: 'Length of request body in bytes' },
              { name: 'Header Completeness', desc: 'Ratio of filled headers to total' },
              { name: 'Historical Success Rate', desc: 'Past success percentage' },
              { name: 'Response Time Pattern', desc: 'Expected response latency' },
              { name: 'Has Authentication', desc: 'Presence of auth headers' },
              { name: 'Has Content-Type', desc: 'Presence of content-type header' },
              { name: 'Is Complex Endpoint', desc: 'URL path depth indicator' },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                <div>
                  <p className="text-sm font-medium text-slate-800">{f.name}</p>
                  <p className="text-xs text-slate-400">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Prediction Form */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-amber-500" /> Predict API Response
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">API URL</label>
            <input
              type="text"
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500"
              placeholder="https://api.example.com/users"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">HTTP Method</label>
            <select
              value={method}
              onChange={e => setMethod(e.target.value as HttpMethod)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              {['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS', 'HEAD'].map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">Headers (one per line, key: value)</label>
          <textarea
            value={headers}
            onChange={e => setHeaders(e.target.value)}
            className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            placeholder="Content-Type: application/json&#10;Authorization: Bearer token"
          />
        </div>
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">Request Body (JSON)</label>
          <textarea
            value={body}
            onChange={e => setBody(e.target.value)}
            className="w-full h-24 bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
            placeholder='{"key": "value"}'
          />
        </div>
        <button
          onClick={runPrediction}
          className="mt-4 px-6 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-medium rounded-lg hover:from-violet-500 hover:to-indigo-500 transition-all flex items-center gap-2 shadow-md shadow-violet-500/25"
        >
          <Brain className="w-5 h-5" /> Run Prediction
        </button>
      </div>

      {/* Prediction Result */}
      {prediction && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <ArrowRight className="w-5 h-5 text-violet-500" /> Prediction Result
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  prediction.category.includes('Success') ? 'bg-emerald-100' :
                  prediction.category.includes('Client') ? 'bg-amber-100' :
                  'bg-red-100'
                }`}>
                  {prediction.category.includes('Success') ? <CheckCircle className="w-5 h-5 text-emerald-600" /> :
                   prediction.category.includes('Client') ? <AlertCircle className="w-5 h-5 text-amber-600" /> :
                   <XCircle className="w-5 h-5 text-red-600" />}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{prediction.category}</p>
                  <p className="text-sm text-slate-500">Confidence: {prediction.confidence}%</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Confidence Level</p>
                <div className="bg-slate-100 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      prediction.confidence >= 70 ? 'bg-emerald-500' :
                      prediction.confidence >= 40 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${prediction.confidence}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-slate-400">Low</span>
                  <span className="text-xs text-slate-400">High</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-700 mb-3">Feature Importance</p>
              <div className="space-y-2">
                {Object.entries(prediction.featureImportance)
                  .sort((a, b) => b[1] - a[1])
                  .map(([name, importance]) => (
                    <div key={name} className="flex items-center gap-2">
                      <span className="text-xs text-slate-600 w-32 truncate">{name}</span>
                      <div className="flex-1 bg-slate-100 rounded-full h-2">
                        <div className="h-2 rounded-full bg-violet-500" style={{ width: `${importance}%` }} />
                      </div>
                      <span className="text-xs text-slate-500 font-mono w-8">{importance}%</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-violet-50 border border-violet-200 rounded-lg">
            <p className="text-sm text-violet-900">
              <strong>Analysis:</strong> Based on the provided parameters, the Random Forest classifier (trained on {trainingData.length} samples)
              predicts a <strong className={categoryColor[prediction.category]}>{prediction.category}</strong> with {prediction.confidence}% confidence.
              {prediction.confidence >= 70
                ? ' This is a high-confidence prediction.'
                : prediction.confidence >= 40
                ? ' Consider reviewing the request parameters for potential issues.'
                : ' Low confidence - the model is uncertain about this prediction. Review all parameters.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
