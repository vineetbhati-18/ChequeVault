import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCheques, type Cheque } from '../context/ChequeContext';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import Modal from '../components/UI/Modal';
import { 
  Search, 
  ArrowUpDown, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Download, 
  FileSpreadsheet, 
  Printer, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  RotateCcw
} from 'lucide-react';

export const AllCheques: React.FC = () => {
  const { cheques, toggleChequeStatus, deleteCheque, allParties, resetAllData } = useCheques();
  const navigate = useNavigate();
  
  // URL Search Parameters
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  // Local Search & Filtering State
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Paid' | 'Pending'>('All');
  const [dateFilter, setDateFilter] = useState<'All' | 'Today' | 'Week' | 'Month' | 'Custom'>('All');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [partyFilter, setPartyFilter] = useState('All');
  
  // Sorting State
  const [sortField, setSortField] = useState<'date' | 'chequeNumber' | 'partyName' | 'amount' | 'status' | 'lateDate'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modals state
  const [selectedCheque, setSelectedCheque] = useState<Cheque | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Sync state if URL query changes (e.g. from topnav global search)
  useEffect(() => {
    const urlQuery = searchParams.get('search');
    if (urlQuery !== null) {
      setSearchQuery(urlQuery);
      setCurrentPage(1);
    }
  }, [searchParams]);

  // Reset page when filters change
  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDateFilter('All');
    setCustomStartDate('');
    setCustomEndDate('');
    setPartyFilter('All');
    setSortField('date');
    setSortDirection('desc');
    setCurrentPage(1);
    setSearchParams({});
  };

  // Helper date checking functions
  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
  };

  const isThisWeek = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const oneJan = new Date(now.getFullYear(), 0, 1);
    const dateWeek = Math.ceil((((date.getTime() - oneJan.getTime()) / 86400000) + oneJan.getDay() + 1) / 7);
    const nowWeek = Math.ceil((((now.getTime() - oneJan.getTime()) / 86400000) + oneJan.getDay() + 1) / 7);
    return dateWeek === nowWeek && date.getFullYear() === now.getFullYear();
  };

  const isThisMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  };

  // 1. Filter Logic
  const filteredCheques = useMemo(() => {
    return cheques.filter(cheque => {
      // Global Search Filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesQuery = 
          cheque.chequeNumber.toLowerCase().includes(query) ||
          cheque.partyName.toLowerCase().includes(query) ||
          cheque.amount.toString().includes(query) ||
          cheque.date.includes(query) ||
          cheque.lateDate.includes(query) ||
          cheque.status.toLowerCase().includes(query) ||
          (cheque.remarks && cheque.remarks.toLowerCase().includes(query));
        
        if (!matchesQuery) return false;
      }

      // Status Filter
      if (statusFilter !== 'All' && cheque.status !== statusFilter) return false;

      // Party Filter
      if (partyFilter !== 'All' && cheque.partyName !== partyFilter) return false;

      // Date Range Filter
      if (dateFilter === 'Today' && !isToday(cheque.date)) return false;
      if (dateFilter === 'Week' && !isThisWeek(cheque.date)) return false;
      if (dateFilter === 'Month' && !isThisMonth(cheque.date)) return false;
      if (dateFilter === 'Custom') {
        if (customStartDate && cheque.date < customStartDate) return false;
        if (customEndDate && cheque.date > customEndDate) return false;
      }

      return true;
    });
  }, [cheques, searchQuery, statusFilter, dateFilter, customStartDate, customEndDate, partyFilter]);

  // 2. Sort Logic
  const sortedCheques = useMemo(() => {
    const sorted = [...filteredCheques];
    sorted.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'amount') {
        comparison = a.amount - b.amount;
      } else if (sortField === 'status') {
        comparison = a.status.localeCompare(b.status);
      } else {
        const valA = a[sortField] || '';
        const valB = b[sortField] || '';
        comparison = valA.localeCompare(valB);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    return sorted;
  }, [filteredCheques, sortField, sortDirection]);

  // 3. Pagination Logic
  const paginatedCheques = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedCheques.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedCheques, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(sortedCheques.length / itemsPerPage);

  const handleSort = (field: 'date' | 'chequeNumber' | 'partyName' | 'amount' | 'status' | 'lateDate') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // 4. Export logic
  const downloadCSV = () => {
    const headers = ['Date,Cheque Number,Account Number,Party Name,Amount,Status,Reminders Config,Reminder Time,Late Date to Pass,Remarks'];
    const rows = sortedCheques.map(c => 
      `"${c.date}","${c.chequeNumber}","${c.accountNumber || ''}","${c.partyName.replace(/"/g, '""')}",${c.amount},"${c.status}","${(c.reminders || []).join('|')}","${c.reminderTime}","${c.lateDate}","${(c.remarks || '').replace(/"/g, '""')}"`
    );
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cheque_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const downloadExcel = () => {
    // Generate XLS using CSV format but Excel content-type
    const headers = ['Date\tCheque Number\tAccount Number\tParty Name\tAmount\tStatus\tReminders Config\tReminder Time\tLate Date to Pass\tRemarks'];
    const rows = sortedCheques.map(c => 
      `${c.date}\t${c.chequeNumber}\t${c.accountNumber || ''}\t${c.partyName}\t${c.amount}\t${c.status}\t${(c.reminders || []).join(', ')}\t${c.reminderTime}\t${c.lateDate}\t${c.remarks || ''}`
    );
    const blob = new Blob([headers.concat(rows).join('\n')], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `cheque_registry_${new Date().toISOString().split('T')[0]}.xls`);
    link.click();
  };

  const triggerPrint = () => {
    window.print();
  };

  const handleDeleteClick = (id: string) => {
    setDeleteConfirmId(id);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      deleteCheque(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* CSS stylesheets specifically injected for printing cleanly */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .printable-table-area, .printable-table-area * {
            visibility: visible;
          }
          .printable-table-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
        }
        @media (max-width: 768px) {
          .registry-filter-row {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />

      {/* Filter and Control Cards */}
      <Card className="no-print" title="Search & Filter Registry" subtitle={`Displaying ${sortedCheques.length} of ${cheques.length} total cheques`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Top Search bar */}
          <div style={{ display: 'flex', gap: '1rem', width: '100%', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Input
                style={{ paddingLeft: '2.5rem' }}
                placeholder="Search cheques by reference #, party name, remarks..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFilterChange(setSearchQuery, e.target.value)}
                icon={<Search size={16} />}
              />
            </div>
            
            <Button variant="outline" style={{ gap: '0.5rem' }} onClick={handleResetFilters}>
              <RotateCcw size={16} /> Reset
            </Button>
          </div>

          {/* Detailed Filters row */}
          <div 
            className="registry-filter-row" 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
              gap: '1rem' 
            }}
          >
            {/* Status */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Payment Status</label>
              <select
                className="form-input"
                value={statusFilter}
                onChange={e => handleFilterChange(setStatusFilter, e.target.value as any)}
                style={{ width: '100%', height: '38px', fontSize: '0.85rem', padding: '0 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value="All">All Statuses</option>
                <option value="Paid">Paid (Cleared)</option>
                <option value="Pending">Pending (Outstanding)</option>
              </select>
            </div>

            {/* Party filter */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Party Wise</label>
              <select
                className="form-input"
                value={partyFilter}
                onChange={e => handleFilterChange(setPartyFilter, e.target.value)}
                style={{ width: '100%', height: '38px', fontSize: '0.85rem', padding: '0 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value="All">All Parties</option>
                {allParties.map((p, idx) => (
                  <option key={idx} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Date filter */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Due Date Period</label>
              <select
                className="form-input"
                value={dateFilter}
                onChange={e => handleFilterChange(setDateFilter, e.target.value as any)}
                style={{ width: '100%', height: '38px', fontSize: '0.85rem', padding: '0 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value="All">All Calendar Dates</option>
                <option value="Today">Due Today</option>
                <option value="Week">Due This Week</option>
                <option value="Month">Due This Month</option>
                <option value="Custom">Custom Range</option>
              </select>
            </div>

            {/* Items Per Page */}
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Rows per page</label>
              <select
                className="form-input"
                value={itemsPerPage}
                onChange={e => handleFilterChange(setItemsPerPage, parseInt(e.target.value))}
                style={{ width: '100%', height: '38px', fontSize: '0.85rem', padding: '0 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              >
                <option value="5">5 rows</option>
                <option value="10">10 rows</option>
                <option value="20">20 rows</option>
                <option value="50">50 rows</option>
              </select>
            </div>
          </div>

          {/* Custom Date Range Picker Block */}
          {dateFilter === 'Custom' && (
            <div 
              className="animate-fade-in"
              style={{ 
                display: 'flex', 
                gap: '1rem', 
                alignItems: 'center', 
                backgroundColor: 'var(--bg-primary)', 
                padding: '0.75rem 1rem', 
                borderRadius: '8px',
                border: '1px solid var(--border-color)',
                marginTop: '-0.25rem' 
              }}
            >
              <Calendar size={14} style={{ color: 'var(--text-secondary)' }} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>Custom range:</span>
              <input 
                type="date" 
                value={customStartDate} 
                onChange={e => handleFilterChange(setCustomStartDate, e.target.value)}
                style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              />
              <span style={{ fontSize: '0.8rem' }}>to</span>
              <input 
                type="date" 
                value={customEndDate} 
                onChange={e => handleFilterChange(setCustomEndDate, e.target.value)}
                style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
              />
            </div>
          )}
        </div>
      </Card>

      {/* Main Registry Table Card */}
      <Card 
        className="printable-table-area"
        title="Cheque Records Registry" 
        subtitle="Full audit trail of issued bank cheques"
        action={
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowResetConfirm(true)} 
              title="Reset Database to Seed Defaults" 
              style={{ gap: '0.25rem', borderColor: 'var(--danger-primary)', color: 'var(--danger-primary)' }}
            >
              <RotateCcw size={14} /> Reset Registry
            </Button>
            <Button variant="outline" size="sm" onClick={downloadCSV} title="Export CSV" style={{ gap: '0.25rem' }}>
              <Download size={14} /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={downloadExcel} title="Export XLS" style={{ gap: '0.25rem' }}>
              <FileSpreadsheet size={14} /> Excel
            </Button>
            <Button variant="outline" size="sm" onClick={triggerPrint} title="Print Registry" style={{ gap: '0.25rem' }}>
              <Printer size={14} /> Print
            </Button>
          </div>
        }
      >
        <div style={{ overflowX: 'auto', margin: '0 -1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                {/* Header columns click to sort */}
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => handleSort('date')}>
                  Date <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => handleSort('lateDate')}>
                  Late Date <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => handleSort('chequeNumber')}>
                  Cheque Number <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer' }} onClick={() => handleSort('partyName')}>
                  Party Name <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer', textAlign: 'right' }} onClick={() => handleSort('amount')}>
                  Amount <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', cursor: 'pointer', textAlign: 'center' }} onClick={() => handleSort('status')}>
                  Status <ArrowUpDown size={12} style={{ display: 'inline', marginLeft: '4px' }} />
                </th>
                <th style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)' }}>
                  Reminder Schedule
                </th>
                <th className="no-print" style={{ padding: '1rem 1.5rem', fontSize: '0.8rem', fontWeight: 650, color: 'var(--text-secondary)', textAlign: 'right' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedCheques.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No cheque records match your search criteria.
                  </td>
                </tr>
              ) : (
                paginatedCheques.map((cheque) => (
                  <tr 
                    key={cheque.id} 
                    style={{ 
                      borderBottom: '1px solid var(--border-color)',
                      transition: 'background-color var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {cheque.date}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--danger-primary)', fontWeight: 600 }}>
                      {cheque.lateDate}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-primary)', fontFamily: 'Outfit, monospace', fontWeight: 600 }}>
                      <div>{cheque.chequeNumber}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500, marginTop: '0.15rem' }}>A/C: {cheque.accountNumber} • Inv: {cheque.invoiceNumber || 'N/A'}</div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {cheque.partyName}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', textAlign: 'right' }}>
                      ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                      <span 
                        style={{ 
                          fontSize: '0.75rem', 
                          fontWeight: 600, 
                          padding: '0.25rem 0.6rem', 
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
                    
                    {/* Action buttons list */}
                    <td className="no-print" style={{ padding: '0.75rem 1.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.35rem', justifyContent: 'flex-end' }}>
                        {/* Toggle paid */}
                        <button
                          onClick={() => toggleChequeStatus(cheque.id)}
                          style={{
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: cheque.status === 'Paid' ? 'var(--warning-primary)' : 'var(--emerald-primary)',
                            padding: '0.35rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'all var(--transition-fast)'
                          }}
                          title={cheque.status === 'Paid' ? "Mark as Pending" : "Mark as Paid"}
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          {cheque.status === 'Paid' ? <XCircle size={14} /> : <CheckCircle size={14} />}
                        </button>
                        
                        {/* View details */}
                        <button
                          onClick={() => setSelectedCheque(cheque)}
                          style={{
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--navy-accent)',
                            padding: '0.35rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'all var(--transition-fast)'
                          }}
                          title="View Details"
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Eye size={14} />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => navigate(`/add-cheque?edit=${cheque.id}`)}
                          style={{
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            padding: '0.35rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'all var(--transition-fast)'
                          }}
                          title="Edit Cheque"
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Edit size={14} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteClick(cheque.id)}
                          style={{
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--danger-primary)',
                            padding: '0.35rem',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'all var(--transition-fast)'
                          }}
                          title="Delete Cheque"
                          onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)'}
                          onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination and Summary footer row */}
        {totalPages > 1 && (
          <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', padding: '0.5rem 0' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Showing Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({sortedCheques.length} items found)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                style={{ gap: '0.25rem' }}
              >
                <ChevronLeft size={14} /> Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                style={{ gap: '0.25rem' }}
              >
                Next <ChevronRight size={14} />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* 5. Details Modal */}
      <Modal
        isOpen={selectedCheque !== null}
        onClose={() => setSelectedCheque(null)}
        title="Cheque Transaction Details"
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
                  ₹{selectedCheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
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
                  // Refresh modal data
                  setSelectedCheque(prev => prev ? { ...prev, status: prev.status === 'Pending' ? 'Paid' : 'Pending' } : null);
                }}
              >
                Mark as {selectedCheque.status === 'Paid' ? 'Pending' : 'Paid'}
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  const id = selectedCheque.id;
                  setSelectedCheque(null);
                  navigate(`/add-cheque?edit=${id}`);
                }}
              >
                Edit Details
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

      {/* 6. Deletion Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Deletion"
        size="sm"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 500 }}>
            Are you sure you want to permanently delete this cheque record?
          </p>
          <p style={{ color: 'var(--danger-primary)', fontSize: '0.8rem', fontWeight: 600 }}>
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Button variant="danger" size="sm" onClick={handleConfirmDelete}>
              Confirm Delete
            </Button>
            <Button variant="outline" size="sm" onClick={() => setDeleteConfirmId(null)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reset Confirmation Modal */}
      <Modal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Reset All Cheques Data"
        size="sm"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 500 }}>
            Are you sure you want to reset all cheques?
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            This will restore the original 6-digit mock cheque database with their 14-digit Account Numbers. All custom entries will be lost.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Button variant="danger" size="sm" onClick={() => {
              resetAllData();
              setShowResetConfirm(false);
            }}>
              Confirm Reset
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowResetConfirm(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
      
    </div>
  );
};

export default AllCheques;
