import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCheques, type Cheque } from '../context/ChequeContext';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Modal from '../components/UI/Modal';
import { 
  Wallet, 
  Clock, 
  CheckCircle2, 
  Landmark, 
  Plus, 
  Bell, 
  ChevronRight
} from 'lucide-react';

// A simple animated counter component for premium SaaS dashboard feel
const AnimatedCounter: React.FC<{ value: number; duration?: number; formatAsCurrency?: boolean }> = ({ 
  value, 
  duration = 800, 
  formatAsCurrency = false 
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setCount(end);
      return;
    }

    const totalMiliseconds = duration;
    const incrementTime = Math.max(Math.floor(totalMiliseconds / Math.abs(end - start || 1)), 15);
    
    let timer = setInterval(() => {
      start += Math.ceil((end - start) / 8); // logarithmic easing
      if (Math.abs(end - start) < 1) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  if (formatAsCurrency) {
    return (
      <span>
        ₹{count.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
    );
  }

  return <span>{count.toLocaleString()}</span>;
};

export const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { cheques, toggleChequeStatus, snoozeReminder } = useCheques();

  // Selected cheque for modal details
  const [selectedCheque, setSelectedCheque] = useState<Cheque | null>(null);

  // Today's date YYYY-MM-DD
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }, []);

  // 1. Calculate live statistics values
  const statsMetrics = useMemo(() => {
    const totalCount = cheques.length;
    const paidCheques = cheques.filter(c => c.status === 'Paid');
    const pendingCheques = cheques.filter(c => c.status === 'Pending');

    const totalPaidCount = paidCheques.length;
    const totalPendingCount = pendingCheques.length;

    const totalAmount = cheques.reduce((sum, c) => sum + c.amount, 0);
    const totalPendingAmount = pendingCheques.reduce((sum, c) => sum + c.amount, 0);
    
    const todayDueCount = cheques.filter(cheque => {
      if (cheque.status !== 'Pending') return false;
      const d1 = new Date(cheque.date);
      const d2 = new Date(todayStr);
      d1.setHours(0,0,0,0);
      d2.setHours(0,0,0,0);
      const diffDays = Math.round((d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24));
      const enabled = cheque.reminders || [];
      return (
        (diffDays === 7 && enabled.includes('7_days')) ||
        (diffDays === 3 && enabled.includes('3_days')) ||
        (diffDays === 1 && enabled.includes('1_day')) ||
        (diffDays === 0 && enabled.includes('due_day')) ||
        (diffDays < 0 && enabled.includes('overdue'))
      );
    }).length;

    return {
      totalCount,
      totalPaidCount,
      totalPendingCount,
      totalAmount,
      totalPendingAmount,
      todayDueCount
    };
  }, [cheques, todayStr]);

  // Statistics cards data structure
  const statsCards = [
    { 
      title: 'Total Cheques', 
      value: statsMetrics.totalCount, 
      change: 'Issued Volume', 
      isCurrency: false, 
      icon: <Landmark size={20} />, 
      color: 'var(--navy-accent)',
      path: '/cheques' 
    },
    { 
      title: 'Paid Cheques', 
      value: statsMetrics.totalPaidCount, 
      change: 'Cleared payments', 
      isCurrency: false, 
      icon: <CheckCircle2 size={20} />, 
      color: 'var(--emerald-primary)',
      path: '/cheques?search=Paid' 
    },
    { 
      title: 'Pending Cheques', 
      value: statsMetrics.totalPendingCount, 
      change: 'Outstanding logs', 
      isCurrency: false, 
      icon: <Clock size={20} />, 
      color: 'var(--warning-primary)',
      path: '/cheques?search=Pending' 
    },
    { 
      title: 'Total Amount', 
      value: statsMetrics.totalAmount, 
      change: 'Cumulative commitment', 
      isCurrency: true, 
      icon: <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'inherit' }}>₹</span>, 
      color: 'var(--secondary)',
      path: '/reports' 
    },
    { 
      title: 'Pending Amount', 
      value: statsMetrics.totalPendingAmount, 
      change: 'Unresolved balances', 
      isCurrency: true, 
      icon: <Wallet size={20} />, 
      color: 'var(--danger-primary)',
      path: '/cheques?search=Pending' 
    },
    { 
      title: "Today's Due Cheques", 
      value: statsMetrics.todayDueCount, 
      change: 'Requires attention', 
      isCurrency: false, 
      icon: <Bell size={20} />, 
      color: 'var(--danger-primary)',
      path: '/reminders' 
    },
  ];

  const todaysDueList = useMemo(() => {
    return cheques.filter(cheque => {
      if (cheque.status !== 'Pending') return false;
      const d1 = new Date(cheque.date);
      const d2 = new Date(todayStr);
      d1.setHours(0,0,0,0);
      d2.setHours(0,0,0,0);
      const diffDays = Math.round((d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24));
      const enabled = cheque.reminders || [];
      return (
        (diffDays === 7 && enabled.includes('7_days')) ||
        (diffDays === 3 && enabled.includes('3_days')) ||
        (diffDays === 1 && enabled.includes('1_day')) ||
        (diffDays === 0 && enabled.includes('due_day')) ||
        (diffDays < 0 && enabled.includes('overdue'))
      );
    });
  }, [cheques, todayStr]);

  // 3. Recent 5 transaction logs
  const recentTransactions = useMemo(() => {
    return [...cheques]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 5);
  }, [cheques]);

  // 4. Monthly Trend Data (mini SVG)
  const miniTrendData = useMemo(() => {
    const monthsMap: Record<string, number> = {};
    const currentYear = new Date().getFullYear();
    const defaultMonths = ['01', '02', '03', '04', '05', '06', '07'];
    defaultMonths.forEach(m => {
      monthsMap[`${currentYear}-${m}`] = 0;
    });

    cheques.forEach(c => {
      const monthKey = c.date.substring(0, 7);
      if (monthsMap[monthKey] !== undefined) {
        monthsMap[monthKey] += c.amount;
      }
    });

    return Object.values(monthsMap).slice(-5); // last 5 months
  }, [cheques]);

  const maxTrendValue = Math.max(...miniTrendData, 1000);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Header Overview Welcome Panel */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '1rem' 
        }}
      >
        <div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Welcome back, {currentUser?.displayName || 'Finance Manager'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            Overview of the cheque books registry, reminders, and outstanding balances.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Button 
            variant="outline" 
            onClick={() => navigate('/reports')}
          >
            Open Analytics
          </Button>
          <Button 
            onClick={() => navigate('/add-cheque')}
            style={{ gap: '0.35rem' }}
          >
            <Plus size={16} /> New Cheque Entry
          </Button>
        </div>
      </div>

      {/* Stats Counters Grid Row */}
      <div className="stats-grid">
        <style dangerouslySetInnerHTML={{__html: `
          .stats-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 1.25rem;
          }
          @media (max-width: 1024px) {
            .stats-grid {
              grid-template-columns: repeat(2, 1fr);
            }
          }
          @media (max-width: 600px) {
            .stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}} />
        {statsCards.map((stat, idx) => (
          <div 
            key={idx} 
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(stat.path)}
          >
            <Card hoverable>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    {stat.title}
                  </p>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 750, margin: '0.4rem 0 0.15rem 0', fontFamily: 'Outfit, sans-serif', color: 'var(--text-primary)' }}>
                    <AnimatedCounter value={stat.value} formatAsCurrency={stat.isCurrency} />
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {stat.change}
                  </span>
                </div>
                <div 
                  style={{ 
                    padding: '0.65rem', 
                    borderRadius: '10px', 
                    backgroundColor: 'var(--bg-primary)', 
                    color: stat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  {stat.icon}
                </div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Main Grid: Today's Due / Activity & Mini charts */}
      <div 
        className="dashboard-grid"
        style={{ 
          display: 'grid', 
          gridTemplateColumns: '2fr 1fr', 
          gap: '1.5rem',
          alignItems: 'start'
        }}
      >
        <style dangerouslySetInnerHTML={{__html: `
          @media (max-width: 1024px) {
            .dashboard-grid {
              grid-template-columns: 1fr !important;
            }
          }
          .floating-add-btn {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            background: linear-gradient(135deg, var(--emerald-primary), #34d399);
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
            border: none;
            cursor: pointer;
            z-index: 500;
            transition: all var(--transition-normal);
            animation: bounce 2.5s infinite;
          }
          .floating-add-btn:hover {
            transform: scale(1.1);
            box-shadow: 0 12px 30px rgba(16, 185, 129, 0.5);
          }
          @keyframes bounce {
            0%, 100%, 20%, 50%, 80% { transform: translateY(0); }
            40% { transform: translateY(-8px); }
            60% { transform: translateY(-4px); }
          }
        `}} />
          
          {/* Column 1: Due Today Cheques */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Card 
              title="Today's Due Cheque Payments" 
              subtitle="Pending cheques scheduled for deposit alarm alerts today"
              action={
                <Link to="/reminders" style={{ fontSize: '0.8rem', color: 'var(--emerald-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.15rem', fontWeight: 600 }}>
                  Reminder Console <ChevronRight size={14} />
                </Link>
              }
            >
              {todaysDueList.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <CheckCircle2 size={36} style={{ color: 'var(--emerald-primary)', marginBottom: '0.5rem', opacity: 0.8 }} />
                  <p style={{ fontSize: '0.85rem', fontWeight: 500 }}>No outstanding due cheques scheduled for today.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {todaysDueList.map(cheque => (
                    <div 
                      key={cheque.id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-primary)',
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '0.75rem'
                      }}
                    >
                      <div>
                        <strong style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{cheque.partyName}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                          Ref: {cheque.chequeNumber} • Alarm: {cheque.reminderTime}
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--danger-primary)', fontFamily: 'Outfit, sans-serif' }}>
                          ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                        
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            onClick={() => toggleChequeStatus(cheque.id)}
                            style={{
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              borderRadius: '4px',
                              border: 'none',
                              backgroundColor: 'var(--emerald-primary)',
                              color: '#ffffff',
                              cursor: 'pointer'
                            }}
                          >
                            Pay
                          </button>
                          <button
                            onClick={() => snoozeReminder(cheque.id, 60)}
                            style={{
                              padding: '0.25rem 0.5rem',
                              fontSize: '0.75rem',
                              fontWeight: 500,
                              borderRadius: '4px',
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'transparent',
                              color: 'var(--text-secondary)',
                              cursor: 'pointer'
                            }}
                          >
                            Snooze
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Recent activity log table */}
            <Card 
              title="Recent Cheque Registry Additions" 
              subtitle="Review the latest entries recorded in the registry"
              action={
                <Link to="/cheques" style={{ fontSize: '0.8rem', color: 'var(--emerald-primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.15rem', fontWeight: 600 }}>
                  View All Registry <ChevronRight size={14} />
                </Link>
              }
            >
              <div style={{ overflowX: 'auto', margin: '0 -1.5rem' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '450px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                      <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Cheque Number</th>
                      <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Payee (Party)</th>
                      <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Date</th>
                      <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'right' }}>Amount</th>
                      <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                          No cheque records available. Click "New Cheque" to get started.
                        </td>
                      </tr>
                    ) : (
                      recentTransactions.map((c, index) => (
                        <tr 
                          key={c.id} 
                          style={{ 
                            borderBottom: index === recentTransactions.length - 1 ? 'none' : '1px solid var(--border-color)',
                            cursor: 'pointer'
                          }}
                          onClick={() => setSelectedCheque(c)}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <td style={{ padding: '0.9rem 1.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>
                            <div>{c.chequeNumber}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '0.1rem' }}>A/C: {c.accountNumber} • Inv: {c.invoiceNumber || 'N/A'}</div>
                          </td>
                          <td style={{ padding: '0.9rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{c.partyName}</td>
                          <td style={{ padding: '0.9rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.date}</td>
                          <td style={{ 
                            padding: '0.9rem 1.5rem', 
                            fontSize: '0.85rem', 
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            fontFamily: 'Outfit, sans-serif',
                            textAlign: 'right' 
                          }}>
                            ₹{c.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          <td style={{ padding: '0.9rem 1.5rem', textAlign: 'center' }}>
                            <span 
                              style={{ 
                                fontSize: '0.7rem', 
                                fontWeight: 600, 
                                padding: '0.15rem 0.45rem', 
                                borderRadius: '20px',
                                backgroundColor: 
                                  c.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 
                                  'rgba(245, 158, 11, 0.1)',
                                color: 
                                  c.status === 'Paid' ? 'var(--emerald-primary)' : 
                                  'var(--warning-primary)'
                              }}
                            >
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Column 2: Mini Visual Analytics */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Cash commitment trend (Line chart) */}
            <Card title="Monthly Cash Trend" subtitle="Trend of issued values (Last 5 Months)">
              <div 
                style={{ 
                  height: '140px', 
                  backgroundColor: 'var(--bg-primary)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '8px', 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center',
                  padding: '1rem',
                  overflow: 'hidden'
                }}
              >
                {cheques.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No trend data</span>
                ) : (
                  <svg width="100%" height="100%" viewBox="0 0 200 80" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="miniTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--emerald-primary)" stopOpacity="0.2"/>
                        <stop offset="100%" stopColor="var(--emerald-primary)" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>
                    
                    {(() => {
                      const points = miniTrendData.map((val, idx) => {
                        const x = 10 + idx * 45;
                        const y = 70 - (val / (maxTrendValue || 1)) * 50;
                        return { x, y };
                      });
                      const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                      const area = `${path} L ${points[points.length - 1].x} 75 L ${points[0].x} 75 Z`;

                      return (
                        <>
                          <path d={area} fill="url(#miniTrendGrad)" />
                          <path d={path} fill="none" stroke="var(--emerald-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          {points.map((p, i) => (
                            <circle key={i} cx={p.x} cy={p.y} r="2.5" fill="var(--bg-secondary)" stroke="var(--emerald-primary)" strokeWidth="1.5" />
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                )}
              </div>
            </Card>

            {/* Paid vs Pending donut */}
            <Card title="Payment Status Ratio" subtitle="Ratios of paid vs pending amounts">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '140px', gap: '1rem' }}>
                {cheques.length === 0 ? (
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No data</span>
                ) : (
                  (() => {
                    const total = statsMetrics.totalAmount;
                    const paid = cheques.filter(c => c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
                    const paidPct = total > 0 ? Math.round((paid / total) * 100) : 50;
                    const pendingPct = 100 - paidPct;

                    return (
                      <>
                        <svg width="90" height="90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="38" fill="transparent" stroke="var(--border-color)" strokeWidth="12" />
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="38" 
                            fill="transparent" 
                            stroke="var(--warning-primary)" 
                            strokeWidth="12" 
                            strokeDasharray="238.76"
                            strokeDashoffset="0"
                            transform="rotate(-90 50 50)"
                          />
                          <circle 
                            cx="50" 
                            cy="50" 
                            r="38" 
                            fill="transparent" 
                            stroke="var(--emerald-primary)" 
                            strokeWidth="12" 
                            strokeDasharray="238.76"
                            strokeDashoffset={(238.76 * pendingPct) / 100}
                            transform="rotate(-90 50 50)"
                          />
                          <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fontSize="13" fontWeight="800" fill="var(--text-primary)" fontFamily="Outfit">
                            {paidPct}%
                          </text>
                        </svg>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.75rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: 'var(--emerald-primary)' }} />
                            <strong style={{ color: 'var(--text-primary)' }}>Cleared: {paidPct}%</strong>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '2px', backgroundColor: 'var(--warning-primary)' }} />
                            <strong style={{ color: 'var(--text-primary)' }}>Outstanding: {pendingPct}%</strong>
                          </div>
                        </div>
                      </>
                    );
                  })()
                )}
              </div>
            </Card>

          </div>

      </div>

      {/* Floating Action Button (FAB) for Add Cheque */}
      <button 
        className="floating-add-btn" 
        onClick={() => navigate('/add-cheque')}
        title="Quick Add Cheque (N)"
        aria-label="Quick add new cheque"
      >
        <Plus size={24} />
      </button>

      {/* Quick View Details Modal */}
      <Modal
        isOpen={selectedCheque !== null}
        onClose={() => setSelectedCheque(null)}
        title="Cheque Log Details"
        size="md"
      >
        {selectedCheque && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Payee (Party Name)</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{selectedCheque.partyName}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount</span>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--emerald-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{selectedCheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Cheque Number</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>{selectedCheque.chequeNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Invoice Number</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>{selectedCheque.invoiceNumber || 'N/A'}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Account Number</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>{selectedCheque.accountNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Issue Date</span>
                <strong style={{ color: 'var(--text-primary)' }}>{selectedCheque.date}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Late Date to Pass</span>
                <strong style={{ color: 'var(--danger-primary)', fontWeight: 650 }}>{selectedCheque.lateDate}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Status</span>
                <span 
                  style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 600, 
                    padding: '0.15rem 0.45rem', 
                    borderRadius: '10px',
                    backgroundColor: selectedCheque.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: selectedCheque.status === 'Paid' ? 'var(--emerald-primary)' : 'var(--warning-primary)'
                  }}
                >
                  {selectedCheque.status}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Reminder Alarms</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.8rem', display: 'block', textTransform: 'capitalize' }}>
                  {(selectedCheque.reminders || []).map(r => r.replace('_', ' ')).join(', ')} at {selectedCheque.reminderTime}
                </span>
              </div>
            </div>

            {selectedCheque.remarks && (
              <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.85rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Remarks / Context</span>
                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>{selectedCheque.remarks}</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => {
                  toggleChequeStatus(selectedCheque.id);
                  setSelectedCheque(prev => prev ? { ...prev, status: prev.status === 'Pending' ? 'Paid' : 'Pending' } : null);
                }}
              >
                Mark as {selectedCheque.status === 'Paid' ? 'Pending' : 'Paid'}
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                style={{ marginLeft: 'auto', border: '1px solid var(--border-color)' }}
                onClick={() => setSelectedCheque(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

export default Dashboard;
