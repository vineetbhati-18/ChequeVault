import React, { useMemo } from 'react';
import { useCheques } from '../context/ChequeContext';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  Wallet, 
  Clock, 
  Users, 
  TrendingUp, 
  Award, 
  Printer, 
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const Reports: React.FC = () => {
  const { cheques, allParties } = useCheques();

  // 1. Calculate General Statistics
  const stats = useMemo(() => {
    if (cheques.length === 0) {
      return {
        totalIssued: 0,
        totalPaid: 0,
        totalPending: 0,
        avgCheque: 0,
        largestCheque: 0,
        partiesCount: 0
      };
    }

    const totalIssued = cheques.reduce((sum, c) => sum + c.amount, 0);
    const totalPaid = cheques.filter(c => c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
    const totalPending = cheques.filter(c => c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0);
    const avgCheque = totalIssued / cheques.length;
    const largestCheque = Math.max(...cheques.map(c => c.amount));
    
    return {
      totalIssued,
      totalPaid,
      totalPending,
      avgCheque,
      largestCheque,
      partiesCount: allParties.length
    };
  }, [cheques, allParties]);

  // 2. Process Monthly Data (for trend line & count bar charts)
  // Let's extract year-month e.g. "2026-06", "2026-07"
  const monthlyData = useMemo(() => {
    const monthsMap: Record<string, { count: number; amount: number; paid: number; pending: number }> = {};
    
    // Default fill last few months if empty
    const currentYear = new Date().getFullYear();
    const defaultMonths = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    defaultMonths.forEach(m => {
      monthsMap[`${currentYear}-${m}`] = { count: 0, amount: 0, paid: 0, pending: 0 };
    });

    cheques.forEach(c => {
      const monthKey = c.date.substring(0, 7); // "YYYY-MM"
      if (!monthsMap[monthKey]) {
        monthsMap[monthKey] = { count: 0, amount: 0, paid: 0, pending: 0 };
      }
      monthsMap[monthKey].count += 1;
      monthsMap[monthKey].amount += c.amount;
      if (c.status === 'Paid') {
        monthsMap[monthKey].paid += c.amount;
      } else {
        monthsMap[monthKey].pending += c.amount;
      }
    });

    // Convert to sorted array
    return Object.entries(monthsMap)
      .map(([month, data]) => {
        const [year, m] = month.split('-');
        const dateObj = new Date(parseInt(year), parseInt(m) - 1, 1);
        const name = dateObj.toLocaleString('default', { month: 'short' });
        return {
          key: month,
          name: `${name} ${year.substring(2)}`,
          ...data
        };
      })
      .sort((a, b) => a.key.localeCompare(b.key))
      .slice(-6); // Take last 6 months for clear display
  }, [cheques]);

  // 3. Process Party-wise Allocation Data (Top 5 Parties by amount)
  const partyWiseData = useMemo(() => {
    const partiesMap: Record<string, number> = {};
    cheques.forEach(c => {
      partiesMap[c.partyName] = (partiesMap[c.partyName] || 0) + c.amount;
    });

    return Object.entries(partiesMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5); // Top 5
  }, [cheques]);

  // Donut chart angles
  const donutRatios = useMemo(() => {
    const total = stats.totalPaid + stats.totalPending;
    if (total === 0) return { paidPct: 50, pendingPct: 50 };
    return {
      paidPct: Math.round((stats.totalPaid / total) * 100),
      pendingPct: Math.round((stats.totalPending / total) * 100)
    };
  }, [stats]);

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Recent transactions list
  const recentTransactions = useMemo(() => {
    return [...cheques]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [cheques]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* CSS overrides for print media */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-report-view, .printable-report-view * {
            visibility: visible;
          }
          .printable-report-view {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
        .chart-svg {
          background-color: var(--bg-primary);
          border-radius: 8px;
          border: 1px solid var(--border-color);
          padding: 10px;
        }
        @media (max-width: 900px) {
          .charts-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />

      {/* Page Title & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }} className="no-print">
        <div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Comprehensive analytics overview of banking cheque transactions.
          </p>
        </div>
        <Button variant="outline" style={{ gap: '0.5rem' }} onClick={handlePrint}>
          <Printer size={16} /> Print Report
        </Button>
      </div>

      <div className="printable-report-view" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        
        {/* Core KPI metrics row */}
        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '1.25rem' 
          }}
        >
          {/* Total Issued */}
          <Card hoverable>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Issued</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{stats.totalIssued.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
              </div>
              <div style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', backgroundColor: 'rgba(37, 99, 235, 0.08)', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'inherit' }}>₹</span>
              </div>
            </div>
          </Card>

          {/* Cleared Paid */}
          <Card hoverable>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Cleared Paid</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--emerald-primary)', marginTop: '0.25rem', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{stats.totalPaid.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
              </div>
              <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(22, 163, 74, 0.08)', color: 'var(--emerald-primary)' }}>
                <Wallet size={20} />
              </div>
            </div>
          </Card>

          {/* Pending Value */}
          <Card hoverable>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Pending Value</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--warning-primary)', marginTop: '0.25rem', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{stats.totalPending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h3>
              </div>
              <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.08)', color: 'var(--warning-primary)' }}>
                <Clock size={20} />
              </div>
            </div>
          </Card>

          {/* Total Parties */}
          <Card hoverable>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Active Parties</span>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem', fontFamily: 'Outfit, sans-serif' }}>
                  {stats.partiesCount} Business Payees
                </h3>
              </div>
              <div style={{ padding: '0.5rem', borderRadius: '8px', backgroundColor: 'rgba(15, 76, 129, 0.08)', color: '#0F4C81' }}>
                <Users size={20} />
              </div>
            </div>
          </Card>
        </div>

        {/* Extra statistics row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
          <Card hoverable>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--emerald-primary)' }}>
                <TrendingUp size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Average Cheque Value</span>
                <h4 style={{ fontSize: '1.35rem', fontWeight: 750, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{stats.avgCheque.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h4>
              </div>
            </div>
          </Card>
          <Card hoverable>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-primary)' }}>
                <Award size={24} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Largest Issued Cheque</span>
                <h4 style={{ fontSize: '1.35rem', fontWeight: 750, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{stats.largestCheque.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </h4>
              </div>
            </div>
          </Card>
        </div>

        {/* Interactive Custom SVG Charting Grid */}
        <div 
          className="charts-grid"
          style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr 1fr', 
            gap: '1.5rem',
            marginTop: '0.5rem' 
          }}
        >
          
          {/* Chart 1: Donut (Paid vs Pending ratio) */}
          <Card title="Payment Status Ratio" subtitle="Proportion of paid (cleared) vs pending (outstanding) cheque volumes">
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '240px', gap: '2rem', flexWrap: 'wrap' }}>
              {cheques.length === 0 ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No data available</span>
              ) : (
                <>
                  <svg width="180" height="180" viewBox="0 0 100 100">
                    {/* Circle Math: radius=35, circumference=2*pi*35=219.91 */}
                    <circle cx="50" cy="50" r="35" fill="transparent" stroke="var(--border-color)" strokeWidth="12" />
                    
                    {/* Pending Arc: Orange */}
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="35" 
                      fill="transparent" 
                      stroke="var(--warning-primary)" 
                      strokeWidth="12" 
                      strokeDasharray="219.91"
                      strokeDashoffset="0"
                      transform="rotate(-90 50 50)"
                    />
                    
                    {/* Paid Arc: Emerald Green */}
                    <circle 
                      cx="50" 
                      cy="50" 
                      r="35" 
                      fill="transparent" 
                      stroke="var(--emerald-primary)" 
                      strokeWidth="12" 
                      strokeDasharray="219.91"
                      strokeDashoffset={(219.91 * donutRatios.pendingPct) / 100}
                      transform="rotate(-90 50 50)"
                      style={{ transition: 'stroke-dashoffset 0.8s ease' }}
                    />
                    
                    <text x="50%" y="46%" dominantBaseline="middle" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)" fontFamily="Outfit">
                      {donutRatios.paidPct}%
                    </text>
                    <text x="50%" y="60%" dominantBaseline="middle" textAnchor="middle" fontSize="6.5" fontWeight="600" fill="var(--text-muted)">
                      CLEARED
                    </text>
                  </svg>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--emerald-primary)' }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 550 }}>Paid: {donutRatios.paidPct}% (₹{stats.totalPaid.toLocaleString()})</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ width: '12px', height: '12px', borderRadius: '4px', backgroundColor: 'var(--warning-primary)' }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 550 }}>Pending: {donutRatios.pendingPct}% (₹{stats.totalPending.toLocaleString()})</span>
                    </div>
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                      Ratio shows overall financial clearance status.
                    </div>
                  </div>
                </>
              )}
            </div>
          </Card>

          {/* Chart 2: Monthly Cheques Count Bar Chart */}
          <Card title="Monthly Cheque Frequency" subtitle="Number of cheques issued month-by-month (Last 6 months)">
            <div style={{ height: '240px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '1rem 0.5rem 2rem 0.5rem', position: 'relative' }}>
              <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', borderBottom: '1px solid var(--border-color)' }} />
              
              {monthlyData.map((d, idx) => {
                const maxCount = Math.max(...monthlyData.map(m => m.count), 1);
                const heightPct = (d.count / maxCount) * 80; // scale max height to 80%
                return (
                  <div 
                    key={idx} 
                    style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      flex: 1, 
                      zIndex: 2, 
                      position: 'relative',
                      height: '100%',
                      justifyContent: 'flex-end'
                    }}
                  >
                    {/* Count text */}
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                      {d.count || '-'}
                    </span>
                    
                    {/* Vertical Bar */}
                    <div 
                      style={{ 
                        width: '28px', 
                        height: `${heightPct}%`, 
                        borderRadius: '6px 6px 0 0',
                        background: 'linear-gradient(to top, var(--secondary), var(--navy-accent))',
                        transition: 'height 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
                        minHeight: d.count > 0 ? '5px' : '0px',
                        cursor: 'pointer'
                      }}
                      title={`${d.name}: ${d.count} Cheques`}
                    />
                    
                    {/* Month Label */}
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', position: 'absolute', bottom: '-20px', whiteSpace: 'nowrap', fontWeight: 500 }}>
                      {d.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Chart 3: Top Parties Allocations (Horizontal Bar Chart) */}
          <Card title="Top Payees Allocation" subtitle="Highest cumulative funds allocated to top business partners">
            <div style={{ height: '240px', display: 'flex', flexDirection: 'column', justifyContent: 'space-around', padding: '0.5rem 0' }}>
              {partyWiseData.length === 0 ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>No party data available</span>
              ) : (
                partyWiseData.map((d, idx) => {
                  const maxAmt = Math.max(...partyWiseData.map(p => p.amount), 1);
                  const widthPct = (d.amount / maxAmt) * 100;
                  return (
                    <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 600 }}>
                        <span style={{ color: 'var(--text-primary)' }}>{d.name}</span>
                        <span style={{ color: 'var(--emerald-primary)' }}>₹{d.amount.toLocaleString()}</span>
                      </div>
                      
                      {/* Horizontal progress bar container */}
                      <div style={{ height: '10px', width: '100%', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                        <div 
                          style={{ 
                            height: '100%', 
                            width: `${widthPct}%`, 
                            backgroundColor: 'var(--emerald-primary)',
                            background: 'linear-gradient(to right, var(--emerald-primary), #34d399)',
                            borderRadius: '3px',
                            transition: 'width 0.8s ease-in-out'
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* Chart 4: Monthly Amount Trend (Line Chart SVG) */}
          <Card title="Monthly Cash flow Trend" subtitle="Total financial commitment trends of cheques over time">
            <div style={{ height: '240px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              {cheques.length === 0 ? (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center' }}>No trend data available</span>
              ) : (
                <div style={{ width: '100%', height: '180px' }}>
                  {/* custom SVG Line Plotting */}
                  <svg width="100%" height="100%" viewBox="0 0 400 150" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--emerald-primary)" stopOpacity="0.25"/>
                        <stop offset="100%" stopColor="var(--emerald-primary)" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>
                    
                    {/* Grid lines */}
                    <line x1="10" y1="30" x2="390" y2="30" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="10" y1="75" x2="390" y2="75" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="10" y1="120" x2="390" y2="120" stroke="var(--border-color)" strokeWidth="0.5" strokeDasharray="4 4" />
                    
                    {/* Math line plot coordinates:
                        x-coordinates: 10, 86, 162, 238, 314, 390 (equally spaced across 6 items)
                        y-coordinates: map amount range [0, max] to [130, 20]
                    */}
                    {(() => {
                      const amounts = monthlyData.map(m => m.amount);
                      const maxVal = Math.max(...amounts, 1000);
                      const minVal = 0;
                      
                      const points = monthlyData.map((d, index) => {
                        const x = 10 + index * 76;
                        // Map y from maxVal to minVal -> y ranges from 20 to 130
                        const y = 130 - ((d.amount - minVal) / (maxVal - minVal)) * 110;
                        return { x, y, amount: d.amount, name: d.name };
                      });
                      
                      const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                      const areaD = `${pathD} L ${points[points.length - 1].x} 135 L ${points[0].x} 135 Z`;

                      return (
                        <>
                          {/* Gradient fill */}
                          <path d={areaD} fill="url(#trendGrad)" />
                          
                          {/* Main line */}
                          <path d={pathD} fill="none" stroke="var(--emerald-primary)" strokeWidth="3" strokeLinecap="round" />
                          
                          {/* Coordinate circle plots */}
                          {points.map((p, i) => (
                            <g key={i}>
                              <circle cx={p.x} cy={p.y} r="4" fill="var(--bg-secondary)" stroke="var(--emerald-primary)" strokeWidth="2.5" />
                              <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="6.5" fontWeight="700" fill="var(--text-primary)">
                                ₹{Math.round(p.amount / 100) / 10}k
                              </text>
                              <text x={p.x} y="145" textAnchor="middle" fontSize="6" fontWeight="600" fill="var(--text-muted)">
                                {p.name}
                              </text>
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Transactions list inside Reports */}
        <Card 
          title="Recent Transactions Audit Trail" 
          subtitle="Audit logs of the last 5 registered cheques"
          action={
            <Link to="/cheques" className="no-print" style={{ fontSize: '0.8rem', color: 'var(--emerald-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.15rem', fontWeight: 600 }}>
              Full Registry View <ChevronRight size={14} />
            </Link>
          }
        >
          <div style={{ overflowX: 'auto', margin: '0 -1.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                  <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Cheque Number</th>
                  <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Payee (Party)</th>
                  <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Date</th>
                  <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'right' }}>Amount</th>
                  <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((c, index) => (
                  <tr 
                    key={c.id} 
                    style={{ 
                      borderBottom: index === recentTransactions.length - 1 ? 'none' : '1px solid var(--border-color)',
                    }}
                  >
                    <td style={{ padding: '0.85rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-primary)', fontFamily: 'Outfit, monospace', fontWeight: 600 }}>
                      <div>{c.chequeNumber}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '0.1rem' }}>A/C: {c.accountNumber}</div>
                    </td>
                    <td style={{ padding: '0.85rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{c.partyName}</td>
                    <td style={{ padding: '0.85rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.date}</td>
                    <td style={{ padding: '0.85rem 1.5rem', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', textAlign: 'right' }}>
                      ₹{c.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '0.85rem 1.5rem', textAlign: 'center' }}>
                      <span 
                        style={{ 
                          fontSize: '0.7rem', 
                          fontWeight: 600, 
                          padding: '0.15rem 0.45rem', 
                          borderRadius: '10px',
                          backgroundColor: c.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                          color: c.status === 'Paid' ? 'var(--emerald-primary)' : 'var(--warning-primary)'
                        }}
                      >
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </div>
  );
};

export default Reports;
