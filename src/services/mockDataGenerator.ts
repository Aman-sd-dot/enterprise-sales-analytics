import { RawTransaction } from '../types/analytics';

const REGIONS = ['North America', 'Europe', 'Asia Pacific', 'Latin America', 'Mumbai (India)'];
const SEGMENTS: ('Enterprise' | 'SMB' | 'Consumer')[] = ['Enterprise', 'SMB', 'Consumer'];

const PRODUCTS = [
  { id: 'PROD-101', name: 'Cloud Enterprise Suite', category: 'Cloud Infrastructure', price: 2499.00 },
  { id: 'PROD-102', name: 'AI Predictive Engine', category: 'Analytics Suite', price: 1899.00 },
  { id: 'PROD-103', name: 'CyberShield Pro Security', category: 'Cyber Security', price: 1299.00 },
  { id: 'PROD-104', name: 'DevOps Automation Hub', category: 'Developer Tools', price: 899.00 },
  { id: 'PROD-105', name: 'Data Pipeline Orchestrator', category: 'Analytics Suite', price: 1499.00 },
  { id: 'PROD-106', name: 'Identity & Access Manager', category: 'Cyber Security', price: 799.00 },
  { id: 'PROD-107', name: 'Customer Data Platform (CDP)', category: 'Enterprise Software', price: 3200.00 },
  { id: 'PROD-108', name: 'Kubernetes Cluster Monitor', category: 'Cloud Infrastructure', price: 650.00 },
];

const CUSTOMERS = [
  { id: 'CUST-001', name: 'Acme Corp', email: 'billing@acme.com', region: 'North America', segment: 'Enterprise' },
  { id: 'CUST-002', name: 'Starlight Tech Solutions', email: 'accounts@starlight.io', region: 'Europe', segment: 'Enterprise' },
  { id: 'CUST-003', name: 'Nexus Dynamics', email: 'ops@nexusdyn.com', region: 'Asia Pacific', segment: 'SMB' },
  { id: 'CUST-004', name: 'Vanguard Systems', email: 'finance@vanguard.org', region: 'North America', segment: 'Enterprise' },
  { id: 'CUST-005', name: 'Apex Software Labs', email: 'contact@apexlabs.co', region: 'Latin America', segment: 'SMB' },
  { id: 'CUST-006', name: 'Quantum Analytics Inc', email: 'dev@quantumanalytics.io', region: 'Europe', segment: 'Enterprise' },
  { id: 'CUST-007', name: 'Horizon Logistics', email: 'purchasing@horizonlog.com', region: 'Asia Pacific', segment: 'SMB' },
  { id: 'CUST-008', name: 'OmniGlobal Media', email: 'it@omniglobal.net', region: 'North America', segment: 'Enterprise' },
  { id: 'CUST-009', name: 'BlueSky Startups', email: 'founder@bluesky.co', region: 'Latin America', segment: 'Consumer' },
  { id: 'CUST-010', name: 'CyberSec Sentinel', email: 'admin@sentinelsec.io', region: 'Europe', segment: 'SMB' },
  { id: 'CUST-011', name: 'HyperDrive Commerce', email: 'sales@hyperdrive.com', region: 'North America', segment: 'Enterprise' },
  { id: 'CUST-012', name: 'EcoTech Innovations', email: 'green@ecotech.org', region: 'Asia Pacific', segment: 'SMB' },
  { id: 'CUST-013', name: 'Tata Digital Labs', email: 'tech@tatadigital.in', region: 'Mumbai (India)', segment: 'Enterprise' },
  { id: 'CUST-014', name: 'Reliance Cloud Services', email: 'contact@reliancecloud.in', region: 'Mumbai (India)', segment: 'Enterprise' },
  { id: 'CUST-015', name: 'Infotech Systems Mumbai', email: 'info@infotechmumbai.in', region: 'Mumbai (India)', segment: 'SMB' },
];

// Helper to generate a random date in 2025/2026
function getRandomDate(): string {
  const start = new Date('2025-01-01').getTime();
  const end = new Date('2026-06-30').getTime();
  const d = new Date(start + Math.random() * (end - start));
  return d.toISOString().split('T')[0];
}

export function generateSyntheticRawTransactions(count: number = 300): RawTransaction[] {
  const transactions: RawTransaction[] = [];

  for (let i = 1; i <= count; i++) {
    const cust = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
    const prod = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    const qty = Math.floor(Math.random() * 5) + 1;
    const discountRate = Math.random() > 0.6 ? (Math.floor(Math.random() * 15) + 5) / 100 : 0;
    const grossPrice = prod.price * qty;
    const discountAmount = Math.round(grossPrice * discountRate);
    const totalRevenue = grossPrice - discountAmount;
    const status: ('Completed' | 'Refunded' | 'Cancelled') = Math.random() > 0.08 ? 'Completed' : (Math.random() > 0.5 ? 'Refunded' : 'Cancelled');
    const paymentMethods: ('Credit Card' | 'Wire Transfer' | 'PayPal' | 'Invoice')[] = ['Credit Card', 'Wire Transfer', 'PayPal', 'Invoice'];

    // Introduce deliberate raw data quirks to test ETL cleaning:
    // e.g. messy category casing, leading/trailing whitespace, missing upper case
    const messyCategory = Math.random() > 0.85 
      ? prod.category.toLowerCase() 
      : (Math.random() > 0.9 ? `  ${prod.category}  ` : prod.category);

    transactions.push({
      transaction_id: `TXN-2025-${String(i).padStart(5, '0')}`,
      customer_id: cust.id,
      customer_name: cust.name,
      customer_email: cust.email,
      customer_region: cust.region,
      customer_segment: cust.segment as any,
      product_id: prod.id,
      product_name: prod.name,
      product_category: messyCategory,
      unit_price: prod.price,
      quantity: qty,
      discount_amount: discountAmount,
      total_revenue: totalRevenue,
      order_date: getRandomDate(),
      payment_method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      status
    });
  }

  // Sort by order_date ascending
  return transactions.sort((a, b) => new Date(a.order_date).getTime() - new Date(b.order_date).getTime());
}
