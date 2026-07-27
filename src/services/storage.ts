import { RoadmapTask } from '../types/analytics';

const ROADMAP_STORAGE_KEY = 'enterprise_analytics_roadmap_v1';

export const INITIAL_ROADMAP: RoadmapTask[] = [
  {
    id: 'task-1',
    week: 1,
    phase: 'Phase 1: Ingestion & Pipeline Setup',
    title: 'Automated Multi-Source Data Ingestion Engine',
    description: 'Design simulated transactional sources (CRM CSVs, E-Commerce JSON logs) and ingestion streaming handlers.',
    deliverables: [
      'Ingestion handler for raw CSV/JSON payload formats',
      'Synthetic dataset generator with configurable volume',
      'Extraction logging & execution timing tracking'
    ],
    completed: false,
    codeReference: 'src/services/mockDataGenerator.ts'
  },
  {
    id: 'task-2',
    week: 2,
    phase: 'Phase 1: Ingestion & Pipeline Setup',
    title: 'Data Cleansing & Category Standardization',
    description: 'Implement string sanitization, category standardization, duplicate removal, and field validation rules.',
    deliverables: [
      'Category normalization rules (e.g. Cloud Infrastructure)',
      'Whitespace trimming & case normalization',
      'Duplicate transaction filtering by ID'
    ],
    completed: false,
    codeReference: 'src/services/etlPipeline.ts'
  },
  {
    id: 'task-3',
    week: 3,
    phase: 'Phase 2: Kimball Data Warehousing',
    title: 'Dimensional Modeling & Star Schema Architecture',
    description: 'Design Kimball Star Schema data warehouse model with surrogate keys, Fact tables, and Dimension tables.',
    deliverables: [
      'Fact Table: fact_sales (grain: single transaction item)',
      'Dimension Tables: dim_customer, dim_product, dim_date, dim_region',
      'Surrogate key sequence generation'
    ],
    completed: false,
    codeReference: 'src/components/StarSchemaVisualizer.tsx'
  },
  {
    id: 'task-4',
    week: 4,
    phase: 'Phase 2: Kimball Data Warehousing',
    title: 'Data Warehouse Load & Integrity Controls',
    description: 'Build fast in-memory data loader mapping foreign keys from dimensions into fact table rows.',
    deliverables: [
      'Surrogate key lookup tables for fast O(1) matching',
      'Net revenue, discount, and gross profit margin calculations',
      'Data integrity validation check during ETL load'
    ],
    completed: false,
    codeReference: 'src/services/etlPipeline.ts'
  },
  {
    id: 'task-5',
    week: 5,
    phase: 'Phase 3: Transformation & Analytics Engine',
    title: 'Customer Lifetime Value (LTV) Calculation',
    description: 'Compute historical and predicted Customer Lifetime Value aggregated across completed transactions.',
    deliverables: [
      'Customer-level revenue aggregation logic',
      'Historical total spent & order count tracking',
      'First order and last order date tracking'
    ],
    completed: false,
    codeReference: 'src/services/etlPipeline.ts'
  },
  {
    id: 'task-6',
    week: 6,
    phase: 'Phase 3: Transformation & Analytics Engine',
    title: 'Customer Churn Risk & RFM Segmentation',
    description: 'Build RFM (Recency, Frequency, Monetary) matrix and statistical churn probability predictor.',
    deliverables: [
      'Recency scoring based on order gap analysis',
      'Churn probability rating (0% to 100%)',
      'RFM segments: Champions, Loyal, At Risk, Need Attention, Hibernating'
    ],
    completed: false,
    codeReference: 'src/components/CustomerAnalytics.tsx'
  },
  {
    id: 'task-7',
    week: 7,
    phase: 'Phase 4: BI Dashboard & Executive Analytics',
    title: 'Executive BI Dashboard & Key Performance Indicators',
    description: 'Develop executive dashboard with high-impact scorecards for Total Revenue, LTV, AOV, and Churn Rate.',
    deliverables: [
      'Executive KPI metric scorecards with trend indicators',
      'Interactive date range & region filters',
      'Monthly sales trends line & area charts'
    ],
    completed: false,
    codeReference: 'src/components/ExecutiveDashboard.tsx'
  },
  {
    id: 'task-8',
    week: 8,
    phase: 'Phase 4: BI Dashboard & Executive Analytics',
    title: 'Regional Performance & Product Category Analytics',
    description: 'Create comparative regional revenue breakdowns, target vs actual progress, and product popularity charts.',
    deliverables: [
      'Regional sales heat/bar chart comparing targets vs net revenue',
      'Top-selling product category distribution pie chart',
      'Segment performance breakdown (Enterprise vs SMB vs Consumer)'
    ],
    completed: false,
    codeReference: 'src/components/ExecutiveDashboard.tsx'
  },
  {
    id: 'task-9',
    week: 9,
    phase: 'Phase 5: SQL Workbench & Pipeline Automation',
    title: 'SQL Workbench & Data Warehouse Query Console',
    description: 'Build interactive SQL query workbench with pre-loaded analytical query templates.',
    deliverables: [
      'SQL query editor & runner',
      'Pre-written analytical templates (High-Value Churn, MRR Growth)',
      'Results export & tabular visualizer'
    ],
    completed: false,
    codeReference: 'src/components/SqlWorkbench.tsx'
  },
  {
    id: 'task-10',
    week: 10,
    phase: 'Phase 5: SQL Workbench & Pipeline Automation',
    title: 'ETL Pipeline Studio & Final Platform Polish',
    description: 'Integrate real-time ETL execution monitor, raw vs cleaned data diff inspector, and roadmap progress tracker.',
    deliverables: [
      'Interactive ETL execution trigger & progress step logs',
      'Interactive 8-10 week roadmap tracker with percentage progress bar',
      'Clean UI glassmorphism design & dark theme polish'
    ],
    completed: true,
    codeReference: 'src/components/EtlStudio.tsx'
  }
];

export function getStoredRoadmap(): RoadmapTask[] {
  try {
    const raw = localStorage.getItem(ROADMAP_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored roadmap:', e);
  }
  return INITIAL_ROADMAP;
}

export function saveStoredRoadmap(tasks: RoadmapTask[]): void {
  try {
    localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Failed to save roadmap:', e);
  }
}
