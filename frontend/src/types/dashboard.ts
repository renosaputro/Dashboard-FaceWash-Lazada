export type ActiveTab = 'beranda' | 'eksplorasi' | 'analitik' | 'duel' | 'simulasi';

export interface OverviewStats {
  total_products: number;
  total_sold: number;
  avg_price: number;
  median_price: number;
  min_price: number;
  max_price: number;
  unique_brands: number;
  unique_locations: number;
  class_distribution: Record<string, number>;
  thresholds: { low: number; high: number };
  train_samples: number;
  test_samples: number;
}

export interface BrandStat {
  name: string;
  count: number;
  total_sold: number;
  avg_sold: number;
  avg_price: number;
  median_price: number;
  high_tier_pct: number;
}

export interface IngredientStat {
  name: string;
  count: number;
  total_sold: number;
  avg_sold: number;
  avg_price: number;
  high_tier_pct: number;
}

export interface SimpleStat {
  name: string;
  count: number;
  total_sold: number;
  avg_price: number;
}

export interface PriceBucket {
  range: string;
  count: number;
  avg_sold: number;
  high_tier_count: number;
}

export interface ModelMetrics {
  model_name: string;
  accuracy: number;
  precision_macro: number;
  recall_macro: number;
  f1_macro: number;
  roc_auc: number;
  cv_mean: number;
  cv_std: number;
  training_time: number;
  confusion_matrix: number[][];
  best_params: Record<string, string | number>;
}

export interface FeatureImportanceItem {
  feature: string;
  importance: number;
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  price: number;
  sold: number;
  tier: 'Tinggi' | 'Sedang' | 'Rendah' | string;
  ingredient: string;
  skin: string;
  region: string;
  location: string;
  volume: number;
  official: boolean;
  bundle: boolean;
  promo: boolean;
}

export interface DashboardSnapshot {
  overview: OverviewStats;
  brands: BrandStat[];
  ingredients: IngredientStat[];
  skin_concerns: SimpleStat[];
  regions: SimpleStat[];
  price_buckets: PriceBucket[];
  models: {
    winner: string;
    winner_name: string;
    class_labels: string[];
    random_forest: ModelMetrics;
    svm: ModelMetrics;
    feature_importance: FeatureImportanceItem[];
  };
  products: Product[];
}

export interface ExplorerFilter {
  query: string;
  brand: string;
  ingredient: string;
  skin: string;
  region: string;
  tier: string;
  maxPrice: number;
  onlyOfficial: boolean;
  onlyBundle: boolean;
  sortBy: 'sold_desc' | 'price_asc' | 'price_desc';
}
