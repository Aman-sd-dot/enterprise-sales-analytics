export interface RawTransaction {
  transaction_id: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  customer_region: string;
  customer_segment: 'Enterprise' | 'SMB' | 'Consumer';
  product_id: string;
  product_name: string;
  product_category: string;
  unit_price: number;
  quantity: number;
  discount_amount: number;
  total_revenue: number;
  order_date: string;
  payment_method: 'Credit Card' | 'Wire Transfer' | 'PayPal' | 'Invoice';
  status: 'Completed' | 'Refunded' | 'Cancelled';
}

// Kimball Star Schema Dimensions
export interface DimCustomer {
  customer_key: number;
  customer_id: string;
  customer_name: string;
  email: string;
  region: string;
  segment: 'Enterprise' | 'SMB' | 'Consumer';
  lifetime_value: number;
  churn_probability: number;
  rfm_segment: 'Champions' | 'Loyal Customers' | 'At Risk' | 'Need Attention' | 'Hibernating';
  first_order_date: string;
  last_order_date: string;
}

export interface DimProduct {
  product_key: number;
  product_id: string;
  product_name: string;
  category: string;
  unit_price: number;
}

export interface DimDate {
  date_key: number; // YYYYMMDD
  full_date: string;
  year: number;
  quarter: number;
  month: number;
  month_name: string;
  day_of_month: number;
  day_of_week: string;
  is_weekend: boolean;
}

export interface DimRegion {
  region_key: number;
  region_name: string;
  country: string;
  target_quarterly_revenue: number;
}

// Kimball Star Schema Fact Table
export interface FactSales {
  sales_fact_key: number;
  transaction_id: string;
  customer_key: number;
  product_key: number;
  date_key: number;
  region_key: number;
  quantity: number;
  unit_price: number;
  discount_amount: number;
  gross_revenue: number;
  net_revenue: number;
  cost_amount: number;
  margin_amount: number;
}

export interface EtlLogMessage {
  id: string;
  timestamp: string;
  step: 'Extract' | 'Clean & Standardize' | 'Transform & Metrics' | 'Load Star Schema';
  status: 'pending' | 'running' | 'success' | 'failed';
  recordsProcessed: number;
  executionTimeMs: number;
  details: string;
}

export interface WarehouseStats {
  factSalesCount: number;
  dimCustomerCount: number;
  dimProductCount: number;
  dimRegionCount: number;
  dimDateCount: number;
  totalNetRevenue: number;
  avgOrderValue: number;
  overallChurnRate: number;
  avgLtv: number;
  lastUpdated: string;
}

export interface RoadmapTask {
  id: string;
  week: number;
  phase: string;
  title: string;
  description: string;
  deliverables: string[];
  completed: boolean;
  codeReference?: string;
}

export interface SqlQueryResult {
  columns: string[];
  rows: Record<string, any>[];
  executionTimeMs: number;
  queryName?: string;
  sqlQuery: string;
}
