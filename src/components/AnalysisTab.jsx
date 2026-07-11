import React, { useState, useMemo, useEffect } from 'react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown } from 'lucide-react';

const formatCurrency = (val) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);
};

const CustomScatterTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="custom-tooltip" style={{ maxWidth: '280px', fontSize: '0.8rem' }}>
        <p className="tooltip-label" style={{ fontWeight: 600 }}>{data.product_name || 'Product Details'}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginTop: '0.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Order ID:</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{data.order_id}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Customer:</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{data.customer_name}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Sales:</span>
            <span style={{ color: 'var(--accent-cyan)', fontWeight: 500 }}>{formatCurrency(data.sales)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Discount:</span>
            <span style={{ color: 'var(--accent-yellow)', fontWeight: 500 }}>{(data.discount * 100).toFixed(0)}%</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Profit:</span>
            <span style={{ color: data.profit >= 0 ? 'var(--accent-green)' : 'var(--accent-rose)', fontWeight: 600 }}>
              {formatCurrency(data.profit)}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function AnalysisTab({ filteredData }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const itemsPerPage = 10;

  // Performance cap: sample scatter plot if dataset is huge
  const scatterPoints = useMemo(() => {
    if (filteredData.length <= 2000) return filteredData;
    // Fast step sampling
    const step = Math.ceil(filteredData.length / 2000);
    const sampled = [];
    for (let i = 0; i < filteredData.length; i += step) {
      sampled.push(filteredData[i]);
    }
    return sampled;
  }, [filteredData]);

  // Handle pagination reset on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filteredData]);

  // Handle Search filtering
  const searchedData = useMemo(() => {
    if (!searchTerm.trim()) return filteredData;
    const lower = searchTerm.toLowerCase();
    return filteredData.filter(row => 
      (row.order_id && row.order_id.toLowerCase().includes(lower)) ||
      (row.customer_name && row.customer_name.toLowerCase().includes(lower)) ||
      (row.product_name && row.product_name.toLowerCase().includes(lower)) ||
      (row.state && row.state.toLowerCase().includes(lower))
    );
  }, [searchTerm, filteredData]);

  // Handle Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return searchedData;
    
    return [...searchedData].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];

      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        return sortConfig.direction === 'asc'
          ? aVal - bVal
          : bVal - aVal;
      }
    });
  }, [searchedData, sortConfig]);

  // Pagination bounds
  const totalPages = Math.max(1, Math.ceil(sortedData.length / itemsPerPage));
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedData, currentPage]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIconClass = (key) => {
    return sortConfig.key === key ? 'active' : '';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* 1. Discount vs Profit Scatter Plot */}
      <div className="glass-card">
        <h2 className="chart-container-title">Discount vs Profit Correlation</h2>
        <div className="chart-wrapper" style={{ height: '360px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.05)" />
              <XAxis 
                type="number" 
                dataKey="discount" 
                name="Discount" 
                unit="%" 
                tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
                stroke="var(--text-secondary)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                domain={[0, 0.9]}
                ticks={[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]}
              />
              <YAxis 
                type="number" 
                dataKey="profit" 
                name="Profit" 
                tickFormatter={(val) => formatCurrency(val)}
                stroke="var(--text-secondary)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<CustomScatterTooltip />} />
              <Scatter name="Transactions" data={scatterPoints}>
                {scatterPoints.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.profit >= 0 ? 'rgba(16, 185, 129, 0.6)' : 'rgba(244, 63, 94, 0.6)'} 
                    stroke={entry.profit >= 0 ? '#10b981' : '#f43f5e'}
                    strokeWidth={0.5}
                    r={3.5}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Raw Transactions Search and Table */}
      <div className="glass-card table-section">
        <div className="table-header-controls">
          <h2 className="chart-container-title" style={{ margin: 0 }}>Filtered Transactions ({sortedData.length})</h2>
          
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input 
              type="text" 
              placeholder="Search Order ID, Customer, State..." 
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('order_id')}>
                  Order ID <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('date')}>
                  Date <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('customer_name')}>
                  Customer <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('segment')}>
                  Segment <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('region')}>
                  Region <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('state')}>
                  State <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer' }} onClick={() => requestSort('category')}>
                  Category <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer', textAlign: 'right' }} onClick={() => requestSort('sales')}>
                  Sales <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer', textAlign: 'right' }} onClick={() => requestSort('profit')}>
                  Profit <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
                <th style={{ cursor: 'pointer', textAlign: 'right' }} onClick={() => requestSort('discount')}>
                  Disc <ArrowUpDown size={12} style={{ marginLeft: '4px', verticalAlign: 'middle' }} />
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.length > 0 ? (
                paginatedData.map((row, idx) => (
                  <tr key={`${row.order_id}-${idx}`}>
                    <td className="val-bold">{row.order_id}</td>
                    <td>{row.date}</td>
                    <td>{row.customer_name}</td>
                    <td>{row.segment}</td>
                    <td>{row.region}</td>
                    <td>{row.state}</td>
                    <td>{row.category}</td>
                    <td style={{ textAlign: 'right' }} className="val-bold">{formatCurrency(row.sales)}</td>
                    <td style={{ textAlign: 'right' }} className={row.profit >= 0 ? 'val-positive' : 'val-negative'}>
                      {formatCurrency(row.profit)}
                    </td>
                    <td style={{ textAlign: 'right' }}>{(row.discount * 100).toFixed(0)}%</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="10" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No transactions found matching your filters and search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        {sortedData.length > 0 && (
          <div className="pagination-controls">
            <span className="pagination-info">
              Showing <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                {Math.min(sortedData.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(sortedData.length, currentPage * itemsPerPage)}
              </span> of <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{sortedData.length}</span> rows
            </span>

            <div className="pagination-buttons">
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(1)} 
                disabled={currentPage === 1}
              >
                <ChevronsLeft size={14} />
              </button>
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} 
                disabled={currentPage === 1}
              >
                <ChevronLeft size={14} />
              </button>
              <span className="pagination-info" style={{ alignSelf: 'center', padding: '0 0.5rem' }}>
                Page <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{currentPage}</span> of {totalPages}
              </span>
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))} 
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={14} />
              </button>
              <button 
                className="pagination-btn" 
                onClick={() => setCurrentPage(totalPages)} 
                disabled={currentPage === totalPages}
              >
                <ChevronsRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
