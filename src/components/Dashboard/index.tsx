import { getHistory, getSavedRequests, getEnvironments } from '../../store';
import { getMLModel, evaluateModel } from '../../ml/randomForest';
import { Send, CheckCircle, AlertTriangle, XCircle, Clock, TrendingUp, BookOpen, Brain, Sparkles, Zap, Globe } from 'lucide-react';

export default function Dashboard() {
  const history = getHistory();
  const saved = getSavedRequests();
  const envs = getEnvironments();
  const model = getMLModel();
  const metrics = model ? evaluateModel() : null;

  const successCount = history.filter(h => h.response && h.response.status >= 200 && h.response.status < 300).length;
  const errorCount = history.filter(h => h.response && h.response.status >= 400).length;
  const totalRequests = history.length;

  const stats = [
    { label: 'Total Requests', value: totalRequests, icon: <Send className="w-5 h-5" />, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10' },
    { label: 'Successful', value: successCount, icon: <CheckCircle className="w-5 h-5" />, color: 'from-emerald-500 to-green-500', bg: 'bg-emerald-500/10' },
    { label: 'Failed', value: errorCount, icon: <XCircle className="w-5 h-5" />, color: 'from-red-500 to-pink-500', bg: 'bg-red-500/10' },
    { label: 'Success Rate', value: totalRequests > 0 ? Math.round((successCount / totalRequests) * 100) + '%' : 'N/A', icon: <TrendingUp className="w-5 h-5" />, color: 'from-violet-500 to-purple-500', bg: 'bg-violet-500/10' },
  ];

  const recentRequests = history.slice(0, 5);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">Overview of your API testing activities and AI modules</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${stat.bg} flex items-center justify-center`}>
                <span className={`bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>{stat.icon}</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" /> Quick Actions
          </h3>
          <div className="space-y-2">
            {[
              { label: 'Test an API', desc: 'Build and send requests', icon: <Send className="w-4 h-4" />, color: 'text-blue-500' },
              { label: 'ML Prediction', desc: 'Predict API response', icon: <Brain className="w-4 h-4" />, color: 'text-violet-500' },
              { label: 'AI Test Cases', desc: 'Generate test scenarios', icon: <Sparkles className="w-4 h-4" />, color: 'text-emerald-500' },
              { label: 'View History', desc: 'Past API requests', icon: <Clock className="w-4 h-4" />, color: 'text-amber-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
                <div className={`w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center ${item.color}`}>
                  {item.icon}
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ML Model Status */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4 text-violet-500" /> ML Model Status
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm text-slate-700">Random Forest Classifier</span>
            </div>
            {metrics && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Accuracy', value: metrics.accuracy + '%', color: 'text-emerald-600' },
                  { label: 'Precision', value: metrics.precision + '%', color: 'text-blue-600' },
                  { label: 'Recall', value: metrics.recall + '%', color: 'text-violet-600' },
                  { label: 'F1 Score', value: metrics.f1 + '%', color: 'text-amber-600' },
                ].map(m => (
                  <div key={m.label} className="bg-slate-50 rounded-lg p-3">
                    <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                    <p className="text-xs text-slate-500">{m.label}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-400">Trained on 45+ API request-response patterns</p>
          </div>
        </div>

        {/* Environment Summary */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 text-blue-500" /> Environments
          </h3>
          <div className="space-y-2">
            {envs.map(env => (
              <div key={env.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                <div>
                  <p className="text-sm font-medium text-slate-800">{env.name}</p>
                  <p className="text-xs text-slate-400 truncate max-w-[160px]">{env.baseUrl}</p>
                </div>
                {env.isDefault && (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium">Default</span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-slate-800">{saved.length}</p>
              <p className="text-xs text-slate-500">Saved</p>
            </div>
            <div className="bg-slate-50 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-slate-800">{envs.length}</p>
              <p className="text-xs text-slate-500">Envs</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Requests */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" /> Recent Requests
        </h3>
        {recentRequests.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No requests yet. Start testing your APIs!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentRequests.map(entry => {
              const statusColor = entry.response
                ? entry.response.status < 300 ? 'bg-emerald-100 text-emerald-700' : entry.response.status < 500 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                : 'bg-slate-100 text-slate-500';
              return (
                <div key={entry.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`px-2 py-0.5 text-xs font-bold rounded ${
                      entry.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                      entry.method === 'POST' ? 'bg-emerald-100 text-emerald-700' :
                      entry.method === 'PUT' ? 'bg-amber-100 text-amber-700' :
                      entry.method === 'DELETE' ? 'bg-red-100 text-red-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>{entry.method}</span>
                    <span className="text-sm text-slate-700 truncate">{entry.url}</span>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {entry.response && (
                      <span className={`px-2 py-0.5 text-xs font-medium rounded ${statusColor}`}>{entry.response.status}</span>
                    )}
                    {entry.error && (
                      <AlertTriangle className="w-4 h-4 text-red-400" />
                    )}
                    <span className="text-xs text-slate-400">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}


