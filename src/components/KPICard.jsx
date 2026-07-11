import React from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  ShoppingCart, 
  Users, 
  Coins, 
  Percent 
} from 'lucide-react';

const formatValue = (value, type) => {
  if (value === undefined || value === null || isNaN(value)) {
    return '0';
  }

  switch (type) {
    case 'sales':
    case 'profits':
      if (Math.abs(value) >= 1_000_000) {
        return `$${(value / 1_000_000).toFixed(2)} M`;
      } else if (Math.abs(value) >= 1_000) {
        return `$${(value / 1_000).toFixed(1)} K`;
      }
      return `$${value.toFixed(2)}`;
      
    case 'orders':
    case 'customers':
      return Math.round(value).toLocaleString();
      
    case 'aov':
      return `$${value.toFixed(2)}`;
      
    case 'margin':
      return `${value.toFixed(2)}%`;
      
    default:
      return value.toString();
  }
};

const getIcon = (type) => {
  switch (type) {
    case 'sales':
      return <DollarSign size={20} />;
    case 'profits':
      return <TrendingUp size={20} />;
    case 'orders':
      return <ShoppingCart size={20} />;
    case 'customers':
      return <Users size={20} />;
    case 'aov':
      return <Coins size={20} />;
    case 'margin':
      return <Percent size={20} />;
    default:
      return <DollarSign size={20} />;
  }
};

export default function KPICard({ title, value, type }) {
  return (
    <div className="glass-card kpi-card" data-type={type}>
      <div className="kpi-header">
        <span className="kpi-title">{title}</span>
        <div className="kpi-icon-wrapper">
          {getIcon(type)}
        </div>
      </div>
      <div className="kpi-value">
        {formatValue(value, type)}
      </div>
    </div>
  );
}
