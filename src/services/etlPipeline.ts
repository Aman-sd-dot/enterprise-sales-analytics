import { 
  RawTransaction, 
  DimCustomer, 
  DimProduct, 
  DimDate, 
  DimRegion, 
  FactSales, 
  EtlLogMessage, 
  WarehouseStats 
} from '../types/analytics';

export interface EtlProcessResult {
  logs: EtlLogMessage[];
  dimCustomers: DimCustomer[];
  dimProducts: DimProduct[];
  dimDates: DimDate[];
  dimRegions: DimRegion[];
  factSales: FactSales[];
  stats: WarehouseStats;
  cleanedRawCount: number;
}

export async function runEtlPipeline(
  rawTransactions: RawTransaction[],
  onProgress?: (logs: EtlLogMessage[]) => void
): Promise<EtlProcessResult> {
  const logs: EtlLogMessage[] = [];

  const addLog = (
    step: EtlLogMessage['step'],
    status: EtlLogMessage['status'],
    recordsProcessed: number,
    executionTimeMs: number,
    details: string
  ) => {
    const log: EtlLogMessage = {
      id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString(),
      step,
      status,
      recordsProcessed,
      executionTimeMs,
      details
    };
    logs.push(log);
    if (onProgress) onProgress([...logs]);
  };

  // STEP 1: EXTRACT
  const startExtract = performance.now();
  addLog('Extract', 'running', 0, 0, 'Extracting raw sales data from transactional CRM/E-Commerce sources...');
  await new Promise(r => setTimeout(r, 400));
  const rawCount = rawTransactions.length;
  const extractDuration = Math.round(performance.now() - startExtract);
  addLog('Extract', 'success', rawCount, extractDuration, `Extracted ${rawCount} raw transaction logs.`);

  // STEP 2: CLEAN & STANDARDIZE
  const startClean = performance.now();
  addLog('Clean & Standardize', 'running', rawCount, 0, 'Sanitizing category strings, trimming whitespace, and filtering invalid transactions...');
  await new Promise(r => setTimeout(r, 500));

  const validTransactions: RawTransaction[] = [];
  const seenTxnIds = new Set<string>();

  for (const txn of rawTransactions) {
    if (!txn.transaction_id || seenTxnIds.has(txn.transaction_id)) continue;
    if (txn.quantity <= 0 || txn.unit_price < 0) continue;

    seenTxnIds.add(txn.transaction_id);

    // Standardize category
    let cleanedCategory = txn.product_category.trim();
    if (cleanedCategory.toLowerCase().includes('cloud')) cleanedCategory = 'Cloud Infrastructure';
    else if (cleanedCategory.toLowerCase().includes('analytics')) cleanedCategory = 'Analytics Suite';
    else if (cleanedCategory.toLowerCase().includes('cyber')) cleanedCategory = 'Cyber Security';
    else if (cleanedCategory.toLowerCase().includes('developer') || cleanedCategory.toLowerCase().includes('dev')) cleanedCategory = 'Developer Tools';
    else if (cleanedCategory.toLowerCase().includes('enterprise') || cleanedCategory.toLowerCase().includes('software')) cleanedCategory = 'Enterprise Software';
    else cleanedCategory = cleanedCategory.charAt(0).toUpperCase() + cleanedCategory.slice(1);

    validTransactions.push({
      ...txn,
      product_category: cleanedCategory,
      customer_name: txn.customer_name.trim(),
      customer_email: txn.customer_email.trim().toLowerCase()
    });
  }

  const cleanDuration = Math.round(performance.now() - startClean);
  addLog('Clean & Standardize', 'success', validTransactions.length, cleanDuration, 
    `Standardized categories & removed ${rawCount - validTransactions.length} invalid/duplicate records.`);

  // STEP 3: TRANSFORM & METRICS (LTV & CHURN SCORING)
  const startTransform = performance.now();
  addLog('Transform & Metrics', 'running', validTransactions.length, 0, 'Calculating Customer Lifetime Value (LTV), Churn Probability, and RFM Segmentation...');
  await new Promise(r => setTimeout(r, 600));

  // Group transactions by customer
  const customerMap = new Map<string, {
    info: RawTransaction;
    orders: RawTransaction[];
    totalSpent: number;
    completedOrders: number;
    firstDate: string;
    lastDate: string;
  }>();

  for (const txn of validTransactions) {
    if (!customerMap.has(txn.customer_id)) {
      customerMap.set(txn.customer_id, {
        info: txn,
        orders: [],
        totalSpent: 0,
        completedOrders: 0,
        firstDate: txn.order_date,
        lastDate: txn.order_date
      });
    }

    const c = customerMap.get(txn.customer_id)!;
    c.orders.push(txn);

    if (txn.status === 'Completed') {
      c.totalSpent += txn.total_revenue;
      c.completedOrders += 1;
    }

    if (new Date(txn.order_date) < new Date(c.firstDate)) c.firstDate = txn.order_date;
    if (new Date(txn.order_date) > new Date(c.lastDate)) c.lastDate = txn.order_date;
  }

  // Construct DimCustomer with RFM & Churn logic
  const now = new Date('2026-07-01').getTime();
  const dimCustomers: DimCustomer[] = [];
  let custKey = 1;

  customerMap.forEach((data, custId) => {
    const lastOrderTime = new Date(data.lastDate).getTime();
    const daysSinceLastOrder = Math.max(0, Math.floor((now - lastOrderTime) / (1000 * 60 * 60 * 24)));

    // Churn Risk Score (0% to 100%)
    let churnProb = 0.15;
    if (daysSinceLastOrder > 180) churnProb += 0.55;
    else if (daysSinceLastOrder > 90) churnProb += 0.30;
    else if (daysSinceLastOrder > 45) churnProb += 0.15;

    if (data.completedOrders > 5) churnProb -= 0.15;
    churnProb = Math.min(0.95, Math.max(0.05, Number(churnProb.toFixed(2))));

    // RFM Segment
    let rfmSegment: DimCustomer['rfm_segment'] = 'Loyal Customers';
    if (data.totalSpent > 10000 && daysSinceLastOrder < 60) rfmSegment = 'Champions';
    else if (daysSinceLastOrder > 120 && data.totalSpent > 5000) rfmSegment = 'At Risk';
    else if (daysSinceLastOrder > 150) rfmSegment = 'Hibernating';
    else if (data.completedOrders <= 2) rfmSegment = 'Need Attention';

    dimCustomers.push({
      customer_key: custKey++,
      customer_id: custId,
      customer_name: data.info.customer_name,
      email: data.info.customer_email,
      region: data.info.customer_region,
      segment: data.info.customer_segment,
      lifetime_value: Math.round(data.totalSpent),
      churn_probability: churnProb,
      rfm_segment: rfmSegment,
      first_order_date: data.firstDate,
      last_order_date: data.lastDate
    });
  });

  // Construct DimProduct
  const productMap = new Map<string, DimProduct>();
  let prodKey = 1;
  for (const txn of validTransactions) {
    if (!productMap.has(txn.product_id)) {
      productMap.set(txn.product_id, {
        product_key: prodKey++,
        product_id: txn.product_id,
        product_name: txn.product_name,
        category: txn.product_category,
        unit_price: txn.unit_price
      });
    }
  }
  const dimProducts = Array.from(productMap.values());

  // Construct DimRegion
  const regionNames = Array.from(new Set(validTransactions.map(t => t.customer_region)));
  const dimRegions: DimRegion[] = regionNames.map((rName, idx) => ({
    region_key: idx + 1,
    region_name: rName,
    country: rName === 'North America' ? 'USA/Canada' : (rName === 'Europe' ? 'EU Unified' : (rName === 'Asia Pacific' ? 'APAC Region' : (rName.includes('Mumbai') ? 'India (Mumbai Hub)' : 'LATAM Region'))),
    target_quarterly_revenue: rName === 'North America' ? 250000 : (rName === 'Europe' ? 200000 : (rName.includes('Mumbai') ? 180000 : 150000))
  }));

  // Construct DimDate
  const dateMap = new Map<number, DimDate>();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (const txn of validTransactions) {
    const d = new Date(txn.order_date);
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const dateKey = year * 10000 + month * 100 + day;

    if (!dateMap.has(dateKey)) {
      const quarter = Math.ceil(month / 3);
      const dayOfWeek = days[d.getDay()];
      dateMap.set(dateKey, {
        date_key: dateKey,
        full_date: txn.order_date,
        year,
        quarter,
        month,
        month_name: months[month - 1],
        day_of_month: day,
        day_of_week: dayOfWeek,
        is_weekend: dayOfWeek === 'Sun' || dayOfWeek === 'Sat'
      });
    }
  }
  const dimDates = Array.from(dateMap.values()).sort((a, b) => a.date_key - b.date_key);

  const transformDuration = Math.round(performance.now() - startTransform);
  addLog('Transform & Metrics', 'success', dimCustomers.length, transformDuration, 
    `Calculated LTV and RFM segments for ${dimCustomers.length} distinct customers.`);

  // STEP 4: LOAD STAR SCHEMA
  const startLoad = performance.now();
  addLog('Load Star Schema', 'running', validTransactions.length, 0, 'Building Fact Table (fact_sales) with foreign surrogate keys...');
  await new Promise(r => setTimeout(r, 500));

  const custKeyLookup = new Map(dimCustomers.map(c => [c.customer_id, c.customer_key]));
  const prodKeyLookup = new Map(dimProducts.map(p => [p.product_id, p.product_key]));
  const regionKeyLookup = new Map(dimRegions.map(r => [r.region_name, r.region_key]));

  const factSales: FactSales[] = [];
  let factKey = 1;

  for (const txn of validTransactions) {
    const d = new Date(txn.order_date);
    const dateKey = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    
    const customer_key = custKeyLookup.get(txn.customer_id) || 1;
    const product_key = prodKeyLookup.get(txn.product_id) || 1;
    const region_key = regionKeyLookup.get(txn.customer_region) || 1;

    const netRev = txn.status === 'Completed' ? txn.total_revenue : 0;
    const cost = Math.round(netRev * 0.45); // estimated COGS 45%
    const margin = netRev - cost;

    factSales.push({
      sales_fact_key: factKey++,
      transaction_id: txn.transaction_id,
      customer_key,
      product_key,
      date_key: dateKey,
      region_key,
      quantity: txn.quantity,
      unit_price: txn.unit_price,
      discount_amount: txn.discount_amount,
      gross_revenue: txn.quantity * txn.unit_price,
      net_revenue: netRev,
      cost_amount: cost,
      margin_amount: margin
    });
  }

  const loadDuration = Math.round(performance.now() - startLoad);
  addLog('Load Star Schema', 'success', factSales.length, loadDuration, 
    `Loaded ${factSales.length} records into Kimball Data Warehouse Star Schema (fact_sales).`);

  // Calculate Warehouse Global Stats
  const totalNetRev = factSales.reduce((acc, f) => acc + f.net_revenue, 0);
  const completedFacts = factSales.filter(f => f.net_revenue > 0);
  const avgOrderVal = completedFacts.length > 0 ? Math.round(totalNetRev / completedFacts.length) : 0;
  const avgChurn = dimCustomers.length > 0 
    ? Number((dimCustomers.reduce((a, c) => a + c.churn_probability, 0) / dimCustomers.length).toFixed(2)) 
    : 0.15;
  const avgLtvVal = dimCustomers.length > 0
    ? Math.round(dimCustomers.reduce((a, c) => a + c.lifetime_value, 0) / dimCustomers.length)
    : 0;

  const stats: WarehouseStats = {
    factSalesCount: factSales.length,
    dimCustomerCount: dimCustomers.length,
    dimProductCount: dimProducts.length,
    dimRegionCount: dimRegions.length,
    dimDateCount: dimDates.length,
    totalNetRevenue: totalNetRev,
    avgOrderValue: avgOrderVal,
    overallChurnRate: avgChurn,
    avgLtv: avgLtvVal,
    lastUpdated: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()
  };

  return {
    logs,
    dimCustomers,
    dimProducts,
    dimDates,
    dimRegions,
    factSales,
    stats,
    cleanedRawCount: validTransactions.length
  };
}
