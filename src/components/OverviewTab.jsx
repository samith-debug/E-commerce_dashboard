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
import KPICard from './KPICard';

const CATEGORIES_ORDER = ['Furniture', 'Office Supplies', 'Technology'];

// Custom formatters
const formatCurrency = (val) => {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(1)}K`;
  return `$${val.toFixed(2)}`;
};

const CustomTooltip = ({ active, payload, label, valName }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">{label}</p>
        <p className="tooltip-item">
          <span>{valName}:</span>
          <span style={{ color: payload[0].payload.color || 'var(--accent-blue)', fontWeight: 600 }}>
            {formatCurrency(payload[0].value)}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export default function OverviewTab({ metrics, filteredData }) {
  // Aggregate category data from filtered rows
  const categorySummary = CATEGORIES_ORDER.map(cat => {
    const rows = filteredData.filter(r => r.category === cat);
    const sales = rows.reduce((sum, r) => sum + r.sales, 0);
    const profit = rows.reduce((sum, r) => sum + r.profit, 0);
    return {
      category: cat,
      sales: Math.round(sales * 100) / 100,
      profit: Math.round(profit * 100) / 100
    };
  });

  // Colors matching Category design
  const salesColors = ['#6366f1', '#3b82f6', '#06b6d4']; // Indigo, Blue, Cyan
  const profitColors = ['#10b981', '#059669', '#34d399']; // Emerald variations

  const salesData = categorySummary.map((item, idx) => ({
    ...item,
    color: salesColors[idx]
  }));

  const profitData = categorySummary.map((item, idx) => ({
    ...item,
    color: profitColors[idx]
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 6 KPI Cards Grid */}
      <div className="kpi-grid">
        <KPICard title="Total Sales" value={metrics.sales} type="sales" />
        <KPICard title="Total Profit" value={metrics.profit} type="profits" />
        <KPICard title="Total Orders" value={metrics.orders} type="orders" />
        <KPICard title="Total Customers" value={metrics.customers} type="customers" />
        <KPICard title="Avg Order Value" value={metrics.aov} type="aov" />
        <KPICard title="Profit Margin" value={metrics.margin} type="margin" />
      </div>

      {/* Row of two Category Bar Charts */}
      <div className="charts-row-two">
        <div className="glass-card">
          <h2 className="chart-container-title">Sales by Category</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={salesData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="category" 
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
                <Tooltip content={<CustomTooltip valName="Sales" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="sales" radius={[8, 8, 0, 0]}>
                  {salesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card">
          <h2 className="chart-container-title">Profit by Category</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={profitData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="category" 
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
                <Tooltip content={<CustomTooltip valName="Profit" />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="profit" radius={[8, 8, 0, 0]}>
                  {profitData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
