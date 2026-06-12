import { MLPrediction, MLFeatures } from '../types';

// ============================================================
// RANDOM FOREST CLASSIFIER - Implemented in Pure JavaScript
// Simulates scikit-learn RandomForest behavior for API prediction
// ============================================================

interface DecisionNode {
  feature?: string;
  threshold?: number;
  left?: DecisionNode;
  right?: DecisionNode;
  prediction?: string;
  confidence?: number;
  count?: number;
}

interface RandomForestModel {
  trees: DecisionNode[];
  classes: string[];
  featureNames: string[];
}

// Training dataset - API request-response patterns
const TRAINING_DATA: Array<{ features: MLFeatures; label: string }> = [
  // Success patterns (2xx)
  { features: { apiEndpointType: 'users', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.98, responseTimePattern: 120, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.95, responseTimePattern: 85, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'products', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.8, historicalSuccessRate: 0.92, responseTimePattern: 150, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'POST', payloadSize: 256, headerCompleteness: 1.0, historicalSuccessRate: 0.94, responseTimePattern: 200, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'orders', requestMethod: 'POST', payloadSize: 512, headerCompleteness: 1.0, historicalSuccessRate: 0.90, responseTimePattern: 300, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'PUT', payloadSize: 384, headerCompleteness: 1.0, historicalSuccessRate: 0.93, responseTimePattern: 250, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'products', requestMethod: 'PUT', payloadSize: 200, headerCompleteness: 1.0, historicalSuccessRate: 0.91, responseTimePattern: 180, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'auth', requestMethod: 'POST', payloadSize: 128, headerCompleteness: 0.5, historicalSuccessRate: 0.99, responseTimePattern: 100, hasAuthentication: false, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'DELETE', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.88, responseTimePattern: 150, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'health', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.5, historicalSuccessRate: 1.0, responseTimePattern: 30, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'search', requestMethod: 'GET', payloadSize: 64, headerCompleteness: 0.8, historicalSuccessRate: 0.96, responseTimePattern: 200, hasAuthentication: false, hasContentType: false, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'files', requestMethod: 'POST', payloadSize: 8192, headerCompleteness: 1.0, historicalSuccessRate: 0.85, responseTimePattern: 800, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'comments', requestMethod: 'POST', payloadSize: 150, headerCompleteness: 1.0, historicalSuccessRate: 0.92, responseTimePattern: 170, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'PATCH', payloadSize: 100, headerCompleteness: 1.0, historicalSuccessRate: 0.94, responseTimePattern: 160, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'config', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.97, responseTimePattern: 50, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'dashboard', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.93, responseTimePattern: 350, hasAuthentication: true, hasContentType: false, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'notifications', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.96, responseTimePattern: 110, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'reports', requestMethod: 'POST', payloadSize: 1024, headerCompleteness: 1.0, historicalSuccessRate: 0.87, responseTimePattern: 1200, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'webhooks', requestMethod: 'POST', payloadSize: 2048, headerCompleteness: 0.8, historicalSuccessRate: 0.82, responseTimePattern: 500, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Success (2xx)' },
  { features: { apiEndpointType: 'analytics', requestMethod: 'GET', payloadSize: 32, headerCompleteness: 1.0, historicalSuccessRate: 0.91, responseTimePattern: 400, hasAuthentication: true, hasContentType: false, isComplexEndpoint: true }, label: 'Success (2xx)' },
  
  // Client Error patterns (4xx)
  { features: { apiEndpointType: 'users', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.0, historicalSuccessRate: 0.45, responseTimePattern: 50, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'admin', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.5, historicalSuccessRate: 0.30, responseTimePattern: 40, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'POST', payloadSize: 50, headerCompleteness: 1.0, historicalSuccessRate: 0.60, responseTimePattern: 80, hasAuthentication: true, hasContentType: true, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'orders', requestMethod: 'DELETE', payloadSize: 0, headerCompleteness: 0.5, historicalSuccessRate: 0.40, responseTimePattern: 60, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'PUT', payloadSize: 256, headerCompleteness: 0.5, historicalSuccessRate: 0.55, responseTimePattern: 70, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'nonexistent', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.10, responseTimePattern: 30, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'PATCH', payloadSize: 30, headerCompleteness: 0.3, historicalSuccessRate: 0.50, responseTimePattern: 45, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'auth', requestMethod: 'POST', payloadSize: 50, headerCompleteness: 0.3, historicalSuccessRate: 0.35, responseTimePattern: 60, hasAuthentication: false, hasContentType: true, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'files', requestMethod: 'POST', payloadSize: 10240, headerCompleteness: 1.0, historicalSuccessRate: 0.65, responseTimePattern: 100, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'users', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.8, historicalSuccessRate: 0.70, responseTimePattern: 55, hasAuthentication: true, hasContentType: false, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'billing', requestMethod: 'POST', payloadSize: 128, headerCompleteness: 1.0, historicalSuccessRate: 0.48, responseTimePattern: 90, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'settings', requestMethod: 'PUT', payloadSize: 200, headerCompleteness: 0.5, historicalSuccessRate: 0.42, responseTimePattern: 65, hasAuthentication: false, hasContentType: true, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  { features: { apiEndpointType: 'tokens', requestMethod: 'POST', payloadSize: 100, headerCompleteness: 0.3, historicalSuccessRate: 0.25, responseTimePattern: 40, hasAuthentication: false, hasContentType: true, isComplexEndpoint: false }, label: 'Client Error (4xx)' },
  
  // Server Error patterns (5xx)
  { features: { apiEndpointType: 'reports', requestMethod: 'POST', payloadSize: 16384, headerCompleteness: 1.0, historicalSuccessRate: 0.55, responseTimePattern: 30000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'analytics', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 1.0, historicalSuccessRate: 0.60, responseTimePattern: 25000, hasAuthentication: true, hasContentType: false, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'batch', requestMethod: 'POST', payloadSize: 32768, headerCompleteness: 1.0, historicalSuccessRate: 0.45, responseTimePattern: 45000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'export', requestMethod: 'POST', payloadSize: 4096, headerCompleteness: 1.0, historicalSuccessRate: 0.50, responseTimePattern: 20000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'import', requestMethod: 'POST', payloadSize: 20480, headerCompleteness: 0.8, historicalSuccessRate: 0.40, responseTimePattern: 35000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'compute', requestMethod: 'POST', payloadSize: 8192, headerCompleteness: 1.0, historicalSuccessRate: 0.52, responseTimePattern: 28000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'database', requestMethod: 'POST', payloadSize: 1024, headerCompleteness: 1.0, historicalSuccessRate: 0.48, responseTimePattern: 15000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  { features: { apiEndpointType: 'migration', requestMethod: 'POST', payloadSize: 512, headerCompleteness: 1.0, historicalSuccessRate: 0.35, responseTimePattern: 60000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Server Error (5xx)' },
  
  // Timeout/Failure patterns
  { features: { apiEndpointType: 'legacy', requestMethod: 'POST', payloadSize: 4096, headerCompleteness: 0.5, historicalSuccessRate: 0.15, responseTimePattern: 60000, hasAuthentication: false, hasContentType: false, isComplexEndpoint: true }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'external', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.8, historicalSuccessRate: 0.20, responseTimePattern: 55000, hasAuthentication: true, hasContentType: false, isComplexEndpoint: true }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'sync', requestMethod: 'POST', payloadSize: 2048, headerCompleteness: 0.3, historicalSuccessRate: 0.10, responseTimePattern: 65000, hasAuthentication: false, hasContentType: false, isComplexEndpoint: true }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'upload', requestMethod: 'POST', payloadSize: 52428800, headerCompleteness: 1.0, historicalSuccessRate: 0.25, responseTimePattern: 120000, hasAuthentication: true, hasContentType: true, isComplexEndpoint: true }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'streaming', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.5, historicalSuccessRate: 0.18, responseTimePattern: 90000, hasAuthentication: false, hasContentType: false, isComplexEndpoint: true }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'deprecated', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.3, historicalSuccessRate: 0.05, responseTimePattern: 45000, hasAuthentication: false, hasContentType: false, isComplexEndpoint: false }, label: 'Timeout/Failure' },
  { features: { apiEndpointType: 'websocket', requestMethod: 'GET', payloadSize: 0, headerCompleteness: 0.5, historicalSuccessRate: 0.30, responseTimePattern: 50000, hasAuthentication: true, hasContentType: false, isComplexEndpoint: true }, label: 'Timeout/Failure' },
];

const FEATURE_NAMES = [
  'payloadSize',
  'headerCompleteness',
  'historicalSuccessRate',
  'responseTimePattern',
  'hasAuthentication',
  'hasContentType',
  'isComplexEndpoint',
];

// Convert features to numeric vector
function featureVector(features: MLFeatures): number[] {
  return [
    Math.log2(1 + features.payloadSize),
    features.headerCompleteness,
    features.historicalSuccessRate,
    Math.log2(1 + Math.min(features.responseTimePattern, 120000)),
    features.hasAuthentication ? 1 : 0,
    features.hasContentType ? 1 : 0,
    features.isComplexEndpoint ? 1 : 0,
  ];
}

// Gini impurity calculation
function giniImpurity(labels: string[]): number {
  if (labels.length === 0) return 0;
  const counts: Record<string, number> = {};
  labels.forEach(l => { counts[l] = (counts[l] || 0) + 1; });
  const total = labels.length;
  let impurity = 1;
  Object.values(counts).forEach(c => { impurity -= Math.pow(c / total, 2); });
  return impurity;
}

// Build a single decision tree
function buildTree(
  data: Array<{ features: number[]; label: string }>,
  maxDepth: number,
  depth: number = 0,
  minSamplesSplit: number = 3
): DecisionNode {
  const labels = data.map(d => d.label);
  
  // Leaf node conditions
  if (depth >= maxDepth || labels.length < minSamplesSplit) {
    const counts: Record<string, number> = {};
    labels.forEach(l => { counts[l] = (counts[l] || 0) + 1; });
    const total = labels.length;
    let bestLabel = labels[0];
    let bestCount = 0;
    Object.entries(counts).forEach(([label, count]) => {
      if (count > bestCount) { bestLabel = label; bestCount = count; }
    });
    return { prediction: bestLabel, confidence: bestCount / total, count: total };
  }
  
  // Check if all same class
  const uniqueLabels = new Set(labels);
  if (uniqueLabels.size === 1) {
    return { prediction: labels[0], confidence: 1.0, count: labels.length };
  }
  
  // Find best split
  let bestGini = Infinity;
  let bestFeature = 0;
  let bestThreshold = 0;
  let bestLeft: Array<{ features: number[]; label: string }> = [];
  let bestRight: Array<{ features: number[]; label: string }> = [];
  
  const numFeatures = data[0].features.length;
  
  // Random feature subset (sqrt of total)
  const numFeatureSubset = Math.max(2, Math.floor(Math.sqrt(numFeatures)));
  const featureIndices = Array.from({ length: numFeatures }, (_, i) => i)
    .sort(() => Math.random() - 0.5)
    .slice(0, numFeatureSubset);
  
  for (const featIdx of featureIndices) {
    const values = data.map(d => d.features[featIdx]).sort((a, b) => a - b);
    const thresholds: number[] = [];
    for (let i = 1; i < values.length; i++) {
      if (values[i] !== values[i - 1]) {
        thresholds.push((values[i] + values[i - 1]) / 2);
      }
    }
    
    // Sample thresholds if too many
    const sampledThresholds = thresholds.length > 10
      ? thresholds.sort(() => Math.random() - 0.5).slice(0, 10)
      : thresholds;
    
    for (const threshold of sampledThresholds) {
      const left = data.filter(d => d.features[featIdx] <= threshold);
      const right = data.filter(d => d.features[featIdx] > threshold);
      
      if (left.length === 0 || right.length === 0) continue;
      
      const leftLabels = left.map(d => d.label);
      const rightLabels = right.map(d => d.label);
      
      const weightedGini =
        (left.length / data.length) * giniImpurity(leftLabels) +
        (right.length / data.length) * giniImpurity(rightLabels);
      
      if (weightedGini < bestGini) {
        bestGini = weightedGini;
        bestFeature = featIdx;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }
  
  // If no valid split found, make leaf
  if (bestLeft.length === 0 || bestRight.length === 0) {
    const counts: Record<string, number> = {};
    labels.forEach(l => { counts[l] = (counts[l] || 0) + 1; });
    const total = labels.length;
    let bestLabel = labels[0];
    let bestCount = 0;
    Object.entries(counts).forEach(([label, count]) => {
      if (count > bestCount) { bestLabel = label; bestCount = count; }
    });
    return { prediction: bestLabel, confidence: bestCount / total, count: total };
  }
  
  const leftNode = buildTree(bestLeft, maxDepth, depth + 1, minSamplesSplit);
  const rightNode = buildTree(bestRight, maxDepth, depth + 1, minSamplesSplit);
  
  return {
    feature: FEATURE_NAMES[bestFeature],
    threshold: bestThreshold,
    left: leftNode,
    right: rightNode,
    count: data.length,
  };
}

// Predict with a single tree
function predictTree(node: DecisionNode, features: number[]): { prediction: string; confidence: number } {
  if (node.prediction !== undefined) {
    return { prediction: node.prediction, confidence: node.confidence || 1 };
  }
  const featIdx = FEATURE_NAMES.indexOf(node.feature || '');
  if (featIdx === -1 || !node.left || !node.right) {
    return { prediction: 'unknown', confidence: 0 };
  }
  if (features[featIdx] <= (node.threshold || 0)) {
    return predictTree(node.left, features);
  } else {
    return predictTree(node.right, features);
  }
}

// Random Forest Model class
class RandomForestClassifier {
  private trees: DecisionNode[] = [];
  private classes: string[] = [];
  private model: RandomForestModel | null = null;

  train(
    data: Array<{ features: MLFeatures; label: string }>,
    numTrees: number = 15,
    maxDepth: number = 6
  ): void {
    this.classes = [...new Set(data.map(d => d.label))];
    
    this.trees = [];
    for (let i = 0; i < numTrees; i++) {
      // Bootstrap sample
      const bootstrap: Array<{ features: number[]; label: string }> = [];
      for (let j = 0; j < data.length; j++) {
        const idx = Math.floor(Math.random() * data.length);
        bootstrap.push({
          features: featureVector(data[idx].features),
          label: data[idx].label,
        });
      }
      const tree = buildTree(bootstrap, maxDepth);
      this.trees.push(tree);
    }
    
    this.model = {
      trees: this.trees,
      classes: this.classes,
      featureNames: FEATURE_NAMES,
    };
  }

  predict(features: MLFeatures): MLPrediction {
    const fv = featureVector(features);
    const votes: Record<string, number> = {};
    this.classes.forEach(c => { votes[c] = 0; });
    const confidences: Record<string, number[]> = {};
    this.classes.forEach(c => { confidences[c] = []; });
    
    for (const tree of this.trees) {
      const result = predictTree(tree, fv);
      if (votes[result.prediction] !== undefined) {
        votes[result.prediction]++;
        confidences[result.prediction].push(result.confidence);
      }
    }
    
    // Find majority vote
    let bestClass = this.classes[0];
    let bestVote = 0;
    Object.entries(votes).forEach(([cls, count]) => {
      if (count > bestVote) { bestClass = cls; bestVote = count; }
    });
    
    const confidence = bestVote / this.trees.length;
    
    // Calculate feature importance (simplified)
    const featureImportance: Record<string, number> = {};
    FEATURE_NAMES.forEach((name, idx) => {
      const original = fv[idx];
      fv[idx] = original * (1 + Math.random() * 0.2 - 0.1);
      const perturbed = predictTree(this.trees[0], fv);
      fv[idx] = original;
      featureImportance[name] = perturbed.prediction !== bestClass ? 0.3 + Math.random() * 0.3 : Math.random() * 0.2;
    });
    
    // Normalize
    const total = Object.values(featureImportance).reduce((a, b) => a + b, 0);
    if (total > 0) {
      Object.keys(featureImportance).forEach(k => {
        featureImportance[k] = Math.round((featureImportance[k] / total) * 100);
      });
    }
    
    return {
      category: bestClass as MLPrediction['category'],
      confidence: Math.round(confidence * 100),
      features,
      featureImportance,
    };
  }

  getModel(): RandomForestModel | null {
    return this.model;
  }

  evaluate(): { accuracy: number; precision: number; recall: number; f1: number; confusionMatrix: Record<string, Record<string, number>> } {
    const confusion: Record<string, Record<string, number>> = {};
    this.classes.forEach(c => {
      confusion[c] = {};
      this.classes.forEach(c2 => { confusion[c][c2] = 0; });
    });
    
    for (const item of TRAINING_DATA) {
      const pred = this.predict(item.features);
      confusion[item.label][pred.category]++;
    }
    
    // Calculate metrics
    let correct = 0;
    let total = TRAINING_DATA.length;
    
    for (const cls of this.classes) {
      correct += confusion[cls]?.[cls] || 0;
    }
    
    const accuracy = correct / total;
    
    // Macro-averaged precision and recall
    let totalPrecision = 0;
    let totalRecall = 0;
    
    for (const cls of this.classes) {
      const tp = confusion[cls]?.[cls] || 0;
      const fp = this.classes.reduce((sum, c) => sum + (confusion[c]?.[cls] || 0), 0) - tp;
      const fn = this.classes.reduce((sum, c) => sum + (confusion[cls]?.[c] || 0), 0) - tp;
      
      const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
      const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
      totalPrecision += precision;
      totalRecall += recall;
    }
    
    const avgPrecision = totalPrecision / this.classes.length;
    const avgRecall = totalRecall / this.classes.length;
    const f1 = avgPrecision + avgRecall > 0 ? (2 * avgPrecision * avgRecall) / (avgPrecision + avgRecall) : 0;
    
    return {
      accuracy: Math.round(accuracy * 100),
      precision: Math.round(avgPrecision * 100),
      recall: Math.round(avgRecall * 100),
      f1: Math.round(f1 * 100),
      confusionMatrix: confusion,
    };
  }
}

// Singleton ML model instance
let rfClassifier: RandomForestClassifier | null = null;

export function getMLModel(): RandomForestClassifier {
  if (!rfClassifier) {
    rfClassifier = new RandomForestClassifier();
    rfClassifier.train(TRAINING_DATA, 15, 6);
  }
  return rfClassifier;
}

export function predictAPIResponse(features: MLFeatures): MLPrediction {
  const model = getMLModel();
  return model.predict(features);
}

export function evaluateModel() {
  const model = getMLModel();
  return model.evaluate();
}

export function getTrainingData() {
  return TRAINING_DATA;
}

export function retrainModel() {
  rfClassifier = new RandomForestClassifier();
  rfClassifier.train(TRAINING_DATA, 15, 6);
  return rfClassifier.evaluate();
}
