import { useState } from 'react';
import { getEnvironments, saveEnvironment, deleteEnvironment, setDefaultEnvironment } from '../../store';
import { Environment, RequestHeader } from '../../types';
import { Plus, Trash2, Globe, Star, Edit2, Check } from 'lucide-react';

export default function EnvironmentsPage() {
  const [environments, setEnvironments] = useState<Environment[]>(getEnvironments());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newEnv, setNewEnv] = useState<Partial<Environment>>({ name: '', baseUrl: '', headers: [] });

  const handleEdit = (env: Environment) => {
    setEditingId(env.id);
    setNewEnv({ ...env });
  };

  const handleSave = () => {
    if (!newEnv.name || !newEnv.baseUrl) return;
    const env: Environment = {
      id: editingId || Math.random().toString(36).substring(2, 11),
      name: newEnv.name || '',
      baseUrl: newEnv.baseUrl || '',
      headers: newEnv.headers || [],
      isDefault: newEnv.isDefault || false,
      createdAt: editingId ? environments.find(e => e.id === editingId)?.createdAt || Date.now() : Date.now(),
    };
    saveEnvironment(env);
    setEnvironments(getEnvironments());
    setEditingId(null);
    setShowAdd(false);
    setNewEnv({ name: '', baseUrl: '', headers: [] });
  };

  const handleDelete = (id: string) => {
    deleteEnvironment(id);
    setEnvironments(getEnvironments());
  };

  const handleSetDefault = (id: string) => {
    setDefaultEnvironment(id);
    setEnvironments(getEnvironments());
  };

  const addHeader = () => {
    const headers = [...(newEnv.headers || []), { key: '', value: '', enabled: true }];
    setNewEnv({ ...newEnv, headers });
  };

  const updateHeader = (index: number, field: 'key' | 'value' | 'enabled', value: string | boolean) => {
    const headers = [...(newEnv.headers || [])];
    headers[index] = { ...headers[index], [field]: value };
    setNewEnv({ ...newEnv, headers });
  };

  const removeHeader = (index: number) => {
    const headers = (newEnv.headers || []).filter((_, i) => i !== index);
    setNewEnv({ ...newEnv, headers });
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Environments</h1>
          <p className="text-slate-500 mt-1">Manage your API environments and configurations</p>
        </div>
        <button
          onClick={() => { setShowAdd(true); setNewEnv({ name: '', baseUrl: '', headers: [] }); setEditingId(null); }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-500 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Environment
        </button>
      </div>

      <div className="grid gap-4">
        {environments.map(env => (
          <div key={env.id} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-900">{env.name}</p>
                    {env.isDefault && (
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs rounded-full font-medium flex items-center gap-1">
                        <Star className="w-3 h-3" /> Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 font-mono">{env.baseUrl}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {!env.isDefault && (
                  <button
                    onClick={() => handleSetDefault(env.id)}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-500 transition-colors"
                    title="Set as Default"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleEdit(env)}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-500 transition-colors"
                  title="Edit"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                {!env.isDefault && (
                  <button
                    onClick={() => handleDelete(env.id)}
                    className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-500 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
            {env.headers.length > 0 && (
              <div className="mt-3 pt-3 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-2">Default Headers ({env.headers.length})</p>
                <div className="flex flex-wrap gap-2">
                  {env.headers.filter(h => h.enabled).map((h, i) => (
                    <span key={i} className="px-2 py-1 bg-slate-100 rounded text-xs font-mono text-slate-600">
                      {h.key}: {h.value}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Edit/Add Modal */}
      {(showAdd || editingId) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              {editingId ? 'Edit Environment' : 'New Environment'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  value={newEnv.name || ''}
                  onChange={e => setNewEnv({ ...newEnv, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g., Production"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Base URL</label>
                <input
                  type="text"
                  value={newEnv.baseUrl || ''}
                  onChange={e => setNewEnv({ ...newEnv, baseUrl: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://api.example.com"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-slate-700">Default Headers</label>
                  <button onClick={addHeader} className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                    <Plus className="w-3 h-3" /> Add
                  </button>
                </div>
                {(newEnv.headers || []).map((h: RequestHeader, i: number) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="checkbox"
                      checked={h.enabled}
                      onChange={e => updateHeader(i, 'enabled', e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    <input
                      type="text"
                      value={h.key}
                      onChange={e => updateHeader(i, 'key', e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Header"
                    />
                    <input
                      type="text"
                      value={h.value}
                      onChange={e => updateHeader(i, 'value', e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Value"
                    />
                    <button onClick={() => removeHeader(i)} className="p-1 text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-200">
              <button
                onClick={() => { setShowAdd(false); setEditingId(null); }}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-500 transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
