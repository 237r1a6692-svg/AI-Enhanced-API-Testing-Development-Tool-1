import React from 'react';
import { Page } from '../../types';
import { getCurrentUser, logoutUser } from '../../store';
import {
  LayoutDashboard, Send, History, Bookmark, Globe, Brain, Sparkles,
  FileCode, LogOut, Terminal, ChevronLeft, ChevronRight, User
} from 'lucide-react';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  onToggle: () => void;
}

const NAV_ITEMS: Array<{ page: Page; icon: React.ReactNode; label: string; section?: string }> = [
  { page: 'dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', section: 'Main' },
  { page: 'api-tester', icon: <Send className="w-5 h-5" />, label: 'API Tester', section: 'Main' },
  { page: 'history', icon: <History className="w-5 h-5" />, label: 'History', section: 'Main' },
  { page: 'saved', icon: <Bookmark className="w-5 h-5" />, label: 'Saved Requests', section: 'Main' },
  { page: 'environments', icon: <Globe className="w-5 h-5" />, label: 'Environments', section: 'Config' },
  { page: 'status-codes', icon: <FileCode className="w-5 h-5" />, label: 'Status Codes', section: 'Config' },
  { page: 'ml-predictor', icon: <Brain className="w-5 h-5" />, label: 'ML Predictor', section: 'AI Modules' },
  { page: 'genai-assistant', icon: <Sparkles className="w-5 h-5" />, label: 'GenAI Assistant', section: 'AI Modules' },
];

export default function Sidebar({ currentPage, onNavigate, collapsed, onToggle }: SidebarProps) {
  const user = getCurrentUser();

  return (
    <div className={`h-screen bg-slate-900 border-r border-slate-800 flex flex-col transition-all duration-300 ${collapsed ? 'w-16' : 'w-64'}`}>
      {/* Logo */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
              <Terminal className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-lg">APIForge</span>
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {NAV_ITEMS.map((item, i) => {
          const showSection = !collapsed && item.section && (i === 0 || NAV_ITEMS[i - 1].section !== item.section);
          const isActive = currentPage === item.page;
          return (
            <React.Fragment key={item.page}>
              {showSection && (
                <div className="px-4 pt-4 pb-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{item.section}</span>
                </div>
              )}
              <button
                onClick={() => onNavigate(item.page)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-400 border-r-2 border-indigo-500'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
                title={collapsed ? item.label : undefined}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* User */}
      {!collapsed && user && (
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-medium text-sm">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            onClick={() => { logoutUser(); window.location.reload(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
      {collapsed && user && (
        <div className="p-3 border-t border-slate-800 flex flex-col items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-medium text-sm">
            <User className="w-4 h-4" />
          </div>
          <button
            onClick={() => { logoutUser(); window.location.reload(); }}
            className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-red-400 transition-all"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
