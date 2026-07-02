import React, { useState, useEffect, useRef } from 'react';
import { useCheques, type Cheque } from '../context/ChequeContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/UI/Card';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { Search, User, DollarSign, Wallet, Clock, FileSpreadsheet, Eye } from 'lucide-react';
import Modal from '../components/UI/Modal';

export const PartyRecords: React.FC = () => {
  const { cheques, allParties, recentParties, toggleChequeStatus } = useCheques();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedParty, setSelectedParty] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Selected cheque for modal details
  const [viewCheque, setViewCheque] = useState<Cheque | null>(null);

  // Autocomplete Suggestions
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSuggestions([]);
      return;
    }
    const filtered = allParties.filter(
      p => p.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSuggestions(filtered);
  }, [searchQuery, allParties]);

  // Click outside suggestions list to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (suggestionRef.current && !suggestionRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSuggestionClick = (name: string) => {
    setSelectedParty(name);
    setSearchQuery(name);
    setShowSuggestions(false);
    showToast(`Loaded records for: ${name}`, 'success');
  };

  const handleSelectParty = (name: string) => {
    setSelectedParty(name);
    setSearchQuery(name);
    showToast(`Loaded records for: ${name}`, 'success');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Find exact match or closest match
      const match = allParties.find(p => p.toLowerCase() === searchQuery.trim().toLowerCase());
      if (match) {
        setSelectedParty(match);
        setSearchQuery(match);
        showToast(`Loaded records for: ${match}`, 'success');
      } else {
        // Find partial matches
        const partials = allParties.filter(p => p.toLowerCase().includes(searchQuery.trim().toLowerCase()));
        if (partials.length > 0) {
          setSelectedParty(partials[0]);
          setSearchQuery(partials[0]);
          showToast(`No exact match. Loaded closest: ${partials[0]}`, 'info');
        } else {
          showToast(`No cheque records found for "${searchQuery}"`, 'error');
        }
      }
      setShowSuggestions(false);
    }
  };

  // Get cheques specifically for selected party
  const partyCheques = React.useMemo(() => {
    if (!selectedParty) return [];
    return cheques.filter(c => c.partyName.toLowerCase() === selectedParty.toLowerCase());
  }, [selectedParty, cheques]);

  // Calculate statistics for the party
  const stats = React.useMemo(() => {
    if (partyCheques.length === 0) {
      return { total: 0, paid: 0, pending: 0, count: 0 };
    }
    const total = partyCheques.reduce((sum, c) => sum + c.amount, 0);
    const paid = partyCheques.filter(c => c.status === 'Paid').reduce((sum, c) => sum + c.amount, 0);
    const pending = partyCheques.filter(c => c.status === 'Pending').reduce((sum, c) => sum + c.amount, 0);
    return {
      total,
      paid,
      pending,
      count: partyCheques.length
    };
  }, [partyCheques]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <style dangerouslySetInnerHTML={{__html: `
        .suggestions-list {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          z-index: 10;
          max-height: 200px;
          overflow-y: auto;
          margin-top: 2px;
        }
        .suggestion-item {
          padding: 0.6rem 1rem;
          cursor: pointer;
          font-size: 0.9rem;
          color: var(--text-primary);
          transition: background-color var(--transition-fast);
        }
        .suggestion-item:hover {
          background-color: var(--surface-hover);
        }
      `}} />

      {/* Search Header Panel */}
      <Card title="Party Audit History Lookup" subtitle="Audit all financial transactions associated with a specific business or individual payee">
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '250px' }} ref={suggestionRef}>
            <Input
              label="Type Party Name"
              placeholder="e.g. ABC Traders, XYZ Logistics..."
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              icon={<Search size={16} />}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-list">
                {suggestions.map((name, index) => (
                  <div 
                    key={index} 
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(name)}
                  >
                    {name}
                  </div>
                ))}
              </div>
            )}
          </div>
          <Button type="submit" variant="primary" style={{ height: '42px', minWidth: '120px' }}>
            Search Party
          </Button>
        </form>

        {/* Quick select pills */}
        <div style={{ marginTop: '1.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
            Recent Parties Quick-Access:
          </span>
          {recentParties.length === 0 ? (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No active parties recorded.</span>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {recentParties.map((party, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectParty(party)}
                  style={{
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.75rem',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: selectedParty.toLowerCase() === party.toLowerCase() ? 'var(--emerald-primary)' : 'var(--bg-primary)',
                    color: selectedParty.toLowerCase() === party.toLowerCase() ? '#ffffff' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontWeight: 500,
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {party}
                </button>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Output details if a party is selected */}
      {!selectedParty ? (
        <div 
          style={{ 
            padding: '4rem 2rem', 
            textAlign: 'center', 
            border: '1px dashed var(--border-color)', 
            borderRadius: 'var(--radius-lg)',
            backgroundColor: 'var(--bg-secondary)',
            color: 'var(--text-muted)' 
          }}
        >
          <User size={48} style={{ margin: '0 auto 1rem auto', opacity: 0.5 }} />
          <h3>Select a Party to View History</h3>
          <p style={{ fontSize: '0.85rem' }}>Search or click one of the recent parties above to display a comprehensive list of cheques, balances, and cleared/pending states.</p>
        </div>
      ) : (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Header title */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Transaction Summary for: <span style={{ color: 'var(--emerald-primary)' }}>{selectedParty}</span>
            </h3>
          </div>

          {/* Summary Cards block */}
          <div 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '1.25rem' 
            }}
          >
            {/* Total issued */}
            <Card hoverable>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL ISSUED</span>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', marginTop: '0.25rem' }}>
                    ₹{stats.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--navy-accent)', borderRadius: '8px' }}>
                  <DollarSign size={20} />
                </div>
              </div>
            </Card>

            {/* Total paid */}
            <Card hoverable>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL PAID</span>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--emerald-primary)', fontFamily: 'Outfit, sans-serif', marginTop: '0.25rem' }}>
                    ₹{stats.paid.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--emerald-primary)', borderRadius: '8px' }}>
                  <Wallet size={20} />
                </div>
              </div>
            </Card>

            {/* Total pending */}
            <Card hoverable>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL PENDING</span>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--warning-primary)', fontFamily: 'Outfit, sans-serif', marginTop: '0.25rem' }}>
                    ₹{stats.pending.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--warning-primary)', borderRadius: '8px' }}>
                  <Clock size={20} />
                </div>
              </div>
            </Card>

            {/* Number of cheques */}
            <Card hoverable>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>CHEQUES ISSUED</span>
                  <h3 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', marginTop: '0.25rem' }}>
                    {stats.count} {stats.count === 1 ? 'Cheque' : 'Cheques'}
                  </h3>
                </div>
                <div style={{ padding: '0.5rem', backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', borderRadius: '8px' }}>
                  <FileSpreadsheet size={20} />
                </div>
              </div>
            </Card>
          </div>

          {/* Detailed table list */}
          <Card title="Cheques Issued Registry" subtitle={`Historical record of cheques given to ${selectedParty}`}>
            <div style={{ overflowX: 'auto', margin: '0 -1.5rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Cheque Number</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Issue Date</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'right' }}>Amount</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'center' }}>Status</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Reminder Schedule</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>Remarks</th>
                    <th style={{ padding: '0.75rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {partyCheques.map((cheque, index) => (
                    <tr 
                      key={cheque.id} 
                      style={{ 
                        borderBottom: index === partyCheques.length - 1 ? 'none' : '1px solid var(--border-color)',
                        transition: 'background-color var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', fontFamily: 'Outfit, monospace', fontWeight: 600 }}>
                        <div>{cheque.chequeNumber}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '0.15rem' }}>A/C: {cheque.accountNumber}</div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        {cheque.date}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', textAlign: 'right' }}>
                        ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                        <span 
                          style={{ 
                            fontSize: '0.75rem', 
                            fontWeight: 600, 
                            padding: '0.2rem 0.5rem', 
                            borderRadius: '20px',
                            backgroundColor: 
                              cheque.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 
                              'rgba(245, 158, 11, 0.1)',
                            color: 
                              cheque.status === 'Paid' ? 'var(--emerald-primary)' : 
                              'var(--warning-primary)'
                          }}
                        >
                          {cheque.status}
                        </span>
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        <div>{(cheque.reminders || []).length} Alert(s)</div>
                        <div style={{ fontSize: '0.75rem', marginTop: '0.15rem' }}>at {cheque.reminderTime}</div>
                      </td>
                      <td style={{ padding: '1rem 1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {cheque.remarks || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>None</span>}
                      </td>
                      <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => toggleChequeStatus(cheque.id)}
                            style={{
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'transparent',
                              color: 'var(--text-secondary)',
                              padding: '0.3rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              fontWeight: 500
                            }}
                          >
                            Set {cheque.status === 'Paid' ? 'Pending' : 'Paid'}
                          </button>
                          <button
                            onClick={() => setViewCheque(cheque)}
                            style={{
                              border: '1px solid var(--border-color)',
                              backgroundColor: 'transparent',
                              color: 'var(--navy-accent)',
                              padding: '0.3rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center'
                            }}
                            title="View Details"
                          >
                            <Eye size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

        </div>
      )}

      {/* View Cheque Modal details */}
      <Modal
        isOpen={viewCheque !== null}
        onClose={() => setViewCheque(null)}
        title="Cheque Details Audit"
        size="md"
      >
        {viewCheque && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Payee (Party Name)</span>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{viewCheque.partyName}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Amount</span>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--emerald-primary)', fontFamily: 'Outfit, sans-serif' }}>
                  ₹{viewCheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.9rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Cheque Number</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>{viewCheque.chequeNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Account Number</span>
                <strong style={{ color: 'var(--text-primary)', fontFamily: 'Outfit, monospace' }}>{viewCheque.accountNumber}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Issue Date</span>
                <strong style={{ color: 'var(--text-primary)' }}>{viewCheque.date}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Late Date to Pass</span>
                <strong style={{ color: 'var(--danger-primary)', fontWeight: 650 }}>{viewCheque.lateDate}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Status</span>
                <span 
                  style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: 600, 
                    padding: '0.15rem 0.45rem', 
                    borderRadius: '10px',
                    backgroundColor: viewCheque.status === 'Paid' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: viewCheque.status === 'Paid' ? 'var(--emerald-primary)' : 'var(--warning-primary)'
                  }}
                >
                  {viewCheque.status}
                </span>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.8rem' }}>Reminder Alarms</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.8rem', display: 'block', textTransform: 'capitalize' }}>
                  {(viewCheque.reminders || []).map(r => r.replace('_', ' ')).join(', ')} at {viewCheque.reminderTime}
                </span>
              </div>
            </div>

            {viewCheque.remarks && (
              <div style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.85rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Remarks / Context</span>
                <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', fontStyle: 'italic' }}>{viewCheque.remarks}</p>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => {
                  toggleChequeStatus(viewCheque.id);
                  setViewCheque((prev: Cheque | null) => prev ? { ...prev, status: prev.status === 'Pending' ? 'Paid' : 'Pending' } : null);
                }}
              >
                Mark as {viewCheque.status === 'Paid' ? 'Pending' : 'Paid'}
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                style={{ marginLeft: 'auto', border: '1px solid var(--border-color)' }}
                onClick={() => setViewCheque(null)}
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

export default PartyRecords;
