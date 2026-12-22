import React, { useState, useRef, useEffect } from 'react';
import { Search, Building2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const POPULAR = [
  { name: 'Amazon', type: 'FAANG' },
  { name: 'Microsoft', type: 'FAANG' },
  { name: 'Google', type: 'FAANG' },
  { name: 'Meta', type: 'FAANG' },
  { name: 'Apple', type: 'FAANG' },
  { name: 'Nvidia', type: 'Semiconductor' },
  { name: 'Qualcomm', type: 'Semiconductor' },
  { name: 'TCS', type: 'Indian IT' },
  { name: 'Infosys', type: 'Indian IT' },
  { name: 'Wipro', type: 'Indian IT' },
  { name: 'HCL', type: 'Indian IT' },
  { name: 'Accenture', type: 'MNC' },
  { name: 'IBM', type: 'MNC' },
  { name: 'Deloitte', type: 'Consulting' },
  { name: 'Goldman Sachs', type: 'Finance' },
  { name: 'JPMorgan', type: 'Finance' },
  { name: 'Flipkart', type: 'Indian Product' },
  { name: 'Zomato', type: 'Indian Startup' },
  { name: 'Swiggy', type: 'Indian Startup' },
  { name: 'Paytm', type: 'Fintech' },
  { name: 'Adobe', type: 'Product' },
  { name: 'Salesforce', type: 'SaaS' },
  { name: 'Oracle', type: 'Enterprise' },
  { name: 'SAP', type: 'Enterprise' },
  { name: 'Uber', type: 'Product' },
  { name: 'Airbnb', type: 'Product' },
  { name: 'Netflix', type: 'Product' },
  { name: 'Atlassian', type: 'SaaS' },
  { name: 'Razorpay', type: 'Fintech' },
  { name: 'CRED', type: 'Fintech' },
  { name: 'PhonePe', type: 'Fintech' },
  { name: 'Ola', type: 'Indian Startup' },
];

export default function CompanySearch({ isHome = false }) {
  const { setCompany } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const filtered = POPULAR.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 8);

  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (name) => {
    setCompany(name);
    setQuery(name);
    setOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setCompany(query.trim());
      setOpen(false);
    }
  };

  if (isHome) {
    return (
      <div ref={wrapRef} className="home-search-wrap">
        <form onSubmit={handleSubmit}>
          <Search className="home-search-icon" size={20} strokeWidth={1.8} />
          <input
            className="home-search-input"
            placeholder="Enter any company name… Amazon, TCS, Startup XYZ…"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            autoComplete="off"
          />
          <button type="submit" className="btn btn-primary home-search-btn">
            Prep Now
          </button>
        </form>
        {open && query.length > 0 && (
          <div className="search-dropdown">
            {filtered.length > 0 ? filtered.map((c) => (
              <div key={c.name} className="search-item" onClick={() => handleSelect(c.name)}>
                <div className="search-item-logo"><Building2 size={17} strokeWidth={1.8} /></div>
                <div className="search-item-info">
                  <div className="search-item-name">{c.name}</div>
                  <div className="search-item-type">{c.type}</div>
                </div>
              </div>
            )) : (
              <div className="search-item" onClick={() => handleSelect(query)}>
                <div className="search-item-logo"><Search size={17} strokeWidth={1.8} /></div>
                <div className="search-item-info">
                  <div className="search-item-name">Search "{query}"</div>
                  <div className="search-item-type">Generate AI content for this company</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="search-container">
      <form onSubmit={handleSubmit}>
        <Search className="search-icon" size={16} strokeWidth={1.8} />
        <input
          className="search-input"
          placeholder="Search company…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          autoComplete="off"
        />
      </form>
      {open && query.length > 0 && (
        <div className="search-dropdown">
          {filtered.length > 0 ? filtered.map((c) => (
            <div key={c.name} className="search-item" onClick={() => handleSelect(c.name)}>
              <div className="search-item-logo"><Building2 size={17} strokeWidth={1.8} /></div>
              <div className="search-item-info">
                <div className="search-item-name">{c.name}</div>
                <div className="search-item-type">{c.type}</div>
              </div>
            </div>
          )) : (
            <div className="search-item" onClick={() => handleSelect(query)}>
              <div className="search-item-logo"><Search size={17} strokeWidth={1.8} /></div>
              <div className="search-item-info">
                <div className="search-item-name">Search "{query}"</div>
                <div className="search-item-type">AI-powered prep guide</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
