import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  BarChart3, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';
import ordersData from './data/orders.json';
import FilterPanel from './components/FilterPanel';
import OverviewTab from './components/OverviewTab';
import BreakdownTab from './components/BreakdownTab';
import AnalysisTab from './components/AnalysisTab';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedSegments, setSelectedSegments] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  // 1. Dynamic Filtering Logic
  const filteredData = useMemo(() => {
    return ordersData.filter(row => {
      const matchSegment = selectedSegments.length === 0 || selectedSegments.includes(row.segment);
      const matchRegion = selectedRegions.length === 0 || selectedRegions.includes(row.region);
      const matchCategory = selectedCategories.length === 0 || selectedCategories.includes(row.category);
      return matchSegment && matchRegion && matchCategory;
    });
  }, [selectedSegments, selectedRegions, selectedCategories]);

  // 2. Dynamic Metric Calculations
  const metrics = useMemo(() => {
    let sales = 0;
    let profit = 0;
    const uniqueOrders = new Set();
    const uniqueCustomers = new Set();

    filteredData.forEach(row => {
      sales += row.sales;
      profit += row.profit;
      if (row.order_id) uniqueOrders.add(row.order_id);
      if (row.customer_id) uniqueCustomers.add(row.customer_id);
    });

    const ordersCount = uniqueOrders.size;
    const customersCount = uniqueCustomers.size;
    const aov = ordersCount > 0 ? sales / ordersCount : 0;
    const margin = sales > 0 ? (profit / sales) * 100 : 0;

    return {
      sales,
      profit,
      orders: ordersCount,
      customers: customersCount,
      aov,
      margin
    };
  }, [filteredData]);

  return (
    <div className="app-container">
      
      {/* Sidebar Navigation */}
      <aside className="sidebar">

        <nav>
          <ul className="navigation-menu">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <LayoutDashboard size={18} />
                <span>Overview</span>
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'breakdown' ? 'active' : ''}`}
                onClick={() => setActiveTab('breakdown')}
              >
                <BarChart3 size={18} />
                <span>Breakdowns</span>
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'analysis' ? 'active' : ''}`}
                onClick={() => setActiveTab('analysis')}
              >
                <TrendingUp size={18} />
                <span>Correlation</span>
              </button>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        
        {/* Title Header */}
        <header className="header-section">
          <div className="header-title-container">
            <h1>E-Commerce Sales Dashboard</h1>
            <p>Real-time corporate performance, transaction distributions, and category breakdowns.</p>
          </div>
        </header>

        {/* Global Slicer Filter Panel */}
        <FilterPanel 
          selectedSegments={selectedSegments}
          setSelectedSegments={setSelectedSegments}
          selectedRegions={selectedRegions}
          setSelectedRegions={setSelectedRegions}
          selectedCategories={selectedCategories}
          setSelectedCategories={setSelectedCategories}
        />

        {/* Tab Rendering Content or Empty State Warning */}
        {filteredData.length > 0 ? (
          <>
            {activeTab === 'overview' && (
              <OverviewTab metrics={metrics} filteredData={filteredData} />
            )}
            {activeTab === 'breakdown' && (
              <BreakdownTab filteredData={filteredData} />
            )}
            {activeTab === 'analysis' && (
              <AnalysisTab filteredData={filteredData} />
            )}
          </>
        ) : (
          <div className="glass-card empty-state">
            <AlertCircle size={40} color="var(--accent-rose)" />
            <h2 className="empty-state-title">No Records Found</h2>
            <p>No transactions match the selected filters. Please expand your Segment, Region, or Category settings.</p>
          </div>
        )}

      </main>

    </div>
  );
}
