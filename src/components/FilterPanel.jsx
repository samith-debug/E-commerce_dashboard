import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

const SEGMENTS = ['Consumer', 'Corporate', 'Home Office'];
const REGIONS = ['Central', 'East', 'South', 'West'];
const CATEGORIES = ['Furniture', 'Office Supplies', 'Technology'];

export default function FilterPanel({
  selectedSegments,
  setSelectedSegments,
  selectedRegions,
  setSelectedRegions,
  selectedCategories,
  setSelectedCategories
}) {
  const isButtonActive = (item, currentList) => {
    // If no filter is active, visually represent all as active/included (Excel style)
    if (currentList.length === 0) return true;
    return currentList.includes(item);
  };

  const handleToggle = (item, currentList, setList, maxOptions) => {
    if (currentList.length === 0) {
      // If all were active, clicking one filters to ONLY that one
      setList([item]);
    } else {
      if (currentList.includes(item)) {
        const nextList = currentList.filter(x => x !== item);
        setList(nextList); // If it becomes empty, it resets to all active in UI and math
      } else {
        const nextList = [...currentList, item];
        if (nextList.length === maxOptions) {
          // Selecting everything is equivalent to resetting (all active)
          setList([]);
        } else {
          setList(nextList);
        }
      }
    }
  };

  const handleResetGroup = (setList) => {
    setList([]);
  };

  const handleResetAll = () => {
    setSelectedSegments([]);
    setSelectedRegions([]);
    setSelectedCategories([]);
  };

  const hasActiveFilters = 
    selectedSegments.length > 0 || 
    selectedRegions.length > 0 || 
    selectedCategories.length > 0;

  return (
    <div className="glass-card filter-card">
      <div className="filter-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} />
          <span>Interactive Slicers / Filters</span>
        </div>
        {hasActiveFilters && (
          <button 
            className="filter-btn" 
            onClick={handleResetAll}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.35rem', 
              fontSize: '0.75rem',
              padding: '0.3rem 0.6rem' 
            }}
          >
            <RotateCcw size={12} />
            Reset All
          </button>
        )}
      </div>
      
      <div className="filters-wrapper">
        {/* Segment Filter Group */}
        <div className="filter-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <span className="filter-group-label">Segment</span>
            {selectedSegments.length > 0 && (
              <span 
                onClick={() => handleResetGroup(setSelectedSegments)} 
                style={{ cursor: 'pointer', fontSize: '0.7rem', color: 'var(--text-muted)' }}
              >
                Clear
              </span>
            )}
          </div>
          <div className="filter-options">
            {SEGMENTS.map(segment => (
              <button
                key={segment}
                className={`filter-btn ${isButtonActive(segment, selectedSegments) ? 'active' : ''}`}
                onClick={() => handleToggle(segment, selectedSegments, setSelectedSegments, SEGMENTS.length)}
              >
                {segment}
              </button>
            ))}
          </div>
        </div>

        {/* Region Filter Group */}
        <div className="filter-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <span className="filter-group-label">Region</span>
            {selectedRegions.length > 0 && (
              <span 
                onClick={() => handleResetGroup(setSelectedRegions)} 
                style={{ cursor: 'pointer', fontSize: '0.7rem', color: 'var(--text-muted)' }}
              >
                Clear
              </span>
            )}
          </div>
          <div className="filter-options">
            {REGIONS.map(region => (
              <button
                key={region}
                className={`filter-btn ${isButtonActive(region, selectedRegions) ? 'active' : ''}`}
                onClick={() => handleToggle(region, selectedRegions, setSelectedRegions, REGIONS.length)}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Group */}
        <div className="filter-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
            <span className="filter-group-label">Category</span>
            {selectedCategories.length > 0 && (
              <span 
                onClick={() => handleResetGroup(setSelectedCategories)} 
                style={{ cursor: 'pointer', fontSize: '0.7rem', color: 'var(--text-muted)' }}
              >
                Clear
              </span>
            )}
          </div>
          <div className="filter-options">
            {CATEGORIES.map(category => (
              <button
                key={category}
                className={`filter-btn ${isButtonActive(category, selectedCategories) ? 'active' : ''}`}
                onClick={() => handleToggle(category, selectedCategories, setSelectedCategories, CATEGORIES.length)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
