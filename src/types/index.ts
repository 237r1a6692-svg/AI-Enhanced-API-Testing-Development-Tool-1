export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';

export interface RequestHeader {
  key: string;
  value: string;
  enabled: boolean;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time: number;
  size: number;
  timestamp: number;
  prediction?: MLPrediction;
}

export interface SavedRequest {
  id: string;
  name: string;
  url: string;
  method: HttpMethod;
  headers: RequestHeader[];
  body: string;
  environment: string;
  createdAt: number;
  tags: string[];
}

export interface HistoryEntry {
  id: string;
  url: string;
  method: HttpMethod;
  response: ApiResponse | null;
  error: string | null;
  timestamp: number;
  environment: string;
}

export interface Environment {
  id: string;
  name: string;
  baseUrl: string;
  headers: RequestHeader[];
  isDefault: boolean;
  createdAt: number;
}

export interface MLPrediction {
  category: 'Success (2xx)' | 'Client Error (4xx)' | 'Server Error (5xx)' | 'Timeout/Failure';
  confidence: number;
  features: MLFeatures;
  featureImportance: Record<string, number>;
}

export interface MLFeatures {
  apiEndpointType: string;
  requestMethod: string;
  payloadSize: number;
  headerCompleteness: number;
  historicalSuccessRate: number;
  responseTimePattern: number;
  hasAuthentication: boolean;
  hasContentType: boolean;
  isComplexEndpoint: boolean;
}

export interface GenAITestCase {
  name: string;
  description: string;
  method: HttpMethod;
  url: string;
  headers: RequestHeader[];
  body: string;
  expectedStatus: number;
  category: 'positive' | 'negative' | 'edge' | 'security';
}

export interface DebuggingSuggestion {
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
  solution: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  createdAt: number;
}

export type Page = 'dashboard' | 'api-tester' | 'history' | 'saved' | 'environments' | 'ml-predictor' | 'genai-assistant' | 'status-codes';
