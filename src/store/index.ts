import { HistoryEntry, SavedRequest, Environment, User } from '../types';

const STORAGE_KEYS = {
  USERS: 'api_test_users',
  CURRENT_USER: 'api_test_current_user',
  HISTORY: 'api_test_history',
  SAVED: 'api_test_saved',
  ENVIRONMENTS: 'api_test_environments',
};

export function getUsers(): User[] {
  const data = localStorage.getItem(STORAGE_KEYS.USERS);
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]): void {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function getCurrentUser(): User | null {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
}

export function setCurrentUser(user: User | null): void {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
}

export function registerUser(name: string, email: string, password: string): { user: User; error: string } {
  const users = getUsers();
  if (users.find(u => u.email === email)) {
    return { user: null as any, error: 'Email already registered' };
  }
  const user: User = {
    id: Math.random().toString(36).substring(2, 11),
    name,
    email,
    avatar: name.charAt(0).toUpperCase(),
    createdAt: Date.now(),
  };
  // Store password separately (in production, never store plain text)
  const passwords = JSON.parse(localStorage.getItem('api_test_passwords') || '{}');
  passwords[email] = password;
  localStorage.setItem('api_test_passwords', JSON.stringify(passwords));
  users.push(user);
  saveUsers(users);
  setCurrentUser(user);
  return { user, error: '' };
}

export function loginUser(email: string, password: string): { user: User; error: string } {
  const users = getUsers();
  const passwords = JSON.parse(localStorage.getItem('api_test_passwords') || '{}');
  const user = users.find(u => u.email === email);
  if (!user) return { user: null as any, error: 'User not found' };
  if (passwords[email] !== password) return { user: null as any, error: 'Invalid password' };
  setCurrentUser(user);
  return { user, error: '' };
}

export function logoutUser(): void {
  setCurrentUser(null);
}

export function getHistory(): HistoryEntry[] {
  const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
  const history = data ? JSON.parse(data) : [];
  return history.sort((a: HistoryEntry, b: HistoryEntry) => b.timestamp - a.timestamp);
}

export function addHistoryEntry(entry: HistoryEntry): void {
  const history = getHistory();
  history.unshift(entry);
  // Keep last 100 entries
  if (history.length > 100) history.length = 100;
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
}

export function clearHistory(): void {
  localStorage.removeItem(STORAGE_KEYS.HISTORY);
}

export function getSavedRequests(): SavedRequest[] {
  const data = localStorage.getItem(STORAGE_KEYS.SAVED);
  return data ? JSON.parse(data) : [];
}

export function saveRequest(request: SavedRequest): void {
  const saved = getSavedRequests();
  const idx = saved.findIndex(s => s.id === request.id);
  if (idx >= 0) {
    saved[idx] = request;
  } else {
    saved.unshift(request);
  }
  localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(saved));
}

export function deleteSavedRequest(id: string): void {
  const saved = getSavedRequests().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.SAVED, JSON.stringify(saved));
}

export function getEnvironments(): Environment[] {
  const data = localStorage.getItem(STORAGE_KEYS.ENVIRONMENTS);
  if (!data) {
    const defaults: Environment[] = [
      { id: 'default-dev', name: 'Development', baseUrl: 'https://jsonplaceholder.typicode.com', headers: [], isDefault: true, createdAt: Date.now() },
      { id: 'default-test', name: 'Testing', baseUrl: 'https://httpbin.org', headers: [], isDefault: false, createdAt: Date.now() },
      { id: 'default-staging', name: 'Staging', baseUrl: 'https://api.github.com', headers: [{ key: 'Accept', value: 'application/vnd.github.v3+json', enabled: true }], isDefault: false, createdAt: Date.now() },
    ];
    localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
}

export function saveEnvironment(env: Environment): void {
  const envs = getEnvironments();
  const idx = envs.findIndex(e => e.id === env.id);
  if (idx >= 0) {
    envs[idx] = env;
  } else {
    envs.push(env);
  }
  localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS, JSON.stringify(envs));
}

export function deleteEnvironment(id: string): void {
  const envs = getEnvironments().filter(e => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS, JSON.stringify(envs));
}

export function setDefaultEnvironment(id: string): void {
  const envs = getEnvironments().map(e => ({ ...e, isDefault: e.id === id }));
  localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS, JSON.stringify(envs));
}

export function getDefaultEnvironment(): Environment | undefined {
  return getEnvironments().find(e => e.isDefault);
}
