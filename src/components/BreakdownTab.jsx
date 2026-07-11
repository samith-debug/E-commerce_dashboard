import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

const REGIONS_ORDER = ['Central', 'East', 'South', 'West'];

// Format currency
const formatCurrency = (val) => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}K`;
  return `$${val.toFixed(2)}`;
};

// Truncate long strings for axis labels
const truncate = (str, len = 22) => {
  if (!str) return '';
  return str.length > len ? str.substring(0, len - 3) + '...' : str;
};

// Custom Tooltip component for horizontal bar charts
const CustomHorizontalTooltip = ({ active, payload, labelKey = 'name', valName = 'Sales' }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="custom-tooltip" style={{ maxWidth: '300px', whiteSpace: 'normal' }}>
        <p className="tooltip-label" style={{ wordBreak: 'break-word' }}>{data[labelKey]}</p>
        <p className="tooltip-item">
          <span>{valName}:</span>
          <span style={{ color: payload[0].color || 'var(--accent-blue)', fontWeight: 600 }}>
            {formatCurrency(payload[0].value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default function BreakdownTab({ filteredData }) {
  
  // 1. Aggregate Region Sales
  const regionData = REGIONS_ORDER.map(region => {
    const rows = filteredData.filter(r => r.region === region);
    const sales = rows.reduce((sum, r) => sum + r.sales, 0);
    return {
      name: region,
      sales: Math.round(sales * 100) / 100
    };
  });

  // 2. Aggregate Top 10 States
  const stateSummary = {};
  filteredData.forEach(row => {
    stateSummary[row.state] = (stateSummary[row.state] || 0) + row.sales;
  });
  const stateData = Object.entries(stateSummary)
    .map(([name, sales]) => ({ name, sales: Math.round(sales * 100) / 100 }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 10)
    .map(item => ({ ...item, displayName: truncate(item.name, 16) }));

  // 3. Aggregate Top 10 Customers
  const customerSummary = {};
  filteredData.forEach(row => {
    customerSummary[row.customer_name] = (customerSummary[row.customer_name] || 0) + row.sales;
  });
  const customerData = Object.entries(customerSummary)
    .map(([name, sales]) => ({ name, sales: Math.round(sales * 100) / 100 }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 10)
    .map(item => ({ ...item, displayName: truncate(item.name, 16) }));

  // 4. Aggregate Top 10 Products
  const productSummary = {};
  filteredData.forEach(row => {
    productSummary[row.product_name] = (productSummary[row.product_name] || 0) + row.sales;
  });
  const productData = Object.entries(productSummary)
    .map(([name, sales]) => ({ name, sales: Math.round(sales * 100) / 100 }))
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 10)
    .map(item => ({ ...item, displayName: truncate(item.name, 20) }));

  return (
    <div className="breakdown-grid">
      
      {/* 1. Sales by Region */}
      <div className="glass-card">
        <h2 className="chart-container-title">Sales by Region</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={regionData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCurrency}
              />
              <Tooltip content={<CustomHorizontalTooltip labelKey="name" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Top 10 States */}
      <div className="glass-card">
        <h2 className="chart-container-title">Top 10 States by Sales</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={stateData}
              layout="vertical"
              margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis 
                type="number"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCurrency}
              />
              <YAxis 
                dataKey="displayName" 
                type="category"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={90}
              />
              <Tooltip content={<CustomHorizontalTooltip labelKey="name" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="sales" fill="#06b6d4" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Top 10 Customers */}
      <div className="glass-card">
        <h2 className="chart-container-title">Top 10 Customers by Sales</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={customerData}
              layout="vertical"
              margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis 
                type="number"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCurrency}
              />
              <YAxis 
                dataKey="displayName" 
                type="category"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={90}
              />
              <Tooltip content={<CustomHorizontalTooltip labelKey="name" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="sales" fill="#8b5cf6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 4. Top 10 Products */}
      <div className="glass-card">
        <h2 className="chart-container-title">Top 10 Products by Sales</h2>
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={productData}
              layout="vertical"
              margin={{ top: 10, right: 10, left: 10, bottom: 5 }}
            >
              <CartesianGrid stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis 
                type="number"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatCurrency}
              />
              <YAxis 
                dataKey="displayName" 
                type="category"
                stroke="var(--text-secondary)" 
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={120}
              />
              <Tooltip content={<CustomHorizontalTooltip labelKey="name" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="sales" fill="#6366f1" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
}
