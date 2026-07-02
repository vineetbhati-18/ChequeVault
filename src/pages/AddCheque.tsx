import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCheques, type Cheque } from '../context/ChequeContext';
import { useToast } from '../context/ToastContext';
import Card from '../components/UI/Card';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { DatePicker } from '../components/UI/DatePicker';
import { Hash, User, FileText, Bell, Clock, Save, RefreshCw, Landmark } from 'lucide-react';

export const AddCheque: React.FC = () => {
  const { 
    addCheque, 
    updateCheque, 
    cheques, 
    allParties, 
    draft, 
    updateDraft, 
    clearDraft 
  } = useCheques();
  
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');

  // Form Fields
  const [date, setDate] = useState('2026-07-01');
  const [chequeNumber, setChequeNumber] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [partyName, setPartyName] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<'Pending' | 'Paid'>('Pending');
  const [remarks, setRemarks] = useState('');
  const [lateDate, setLateDate] = useState('2026-10-01');
  const [reminders, setReminders] = useState<Cheque['reminders']>(['7_days', '3_days', '1_day', 'due_day', 'overdue']);
  
  // Comfortable Time Selection State
  const [reminderTimeMode, setReminderTimeMode] = useState('09:00'); 
  const [customTime, setCustomTime] = useState('09:00');

  const [errors, setErrors] = useState<{ chequeNumber?: string; accountNumber?: string; invoiceNumber?: string }>({});
  
  // Real-time digit checks
  useEffect(() => {
    const nextErrors: { chequeNumber?: string; accountNumber?: string; invoiceNumber?: string } = {};
    if (chequeNumber.length > 0 && chequeNumber.length !== 6) {
      nextErrors.chequeNumber = 'Must be exactly 6 digits.';
    }
    if (accountNumber.length > 0 && accountNumber.length !== 14) {
      nextErrors.accountNumber = 'Must be exactly 14 digits.';
    }
    if (invoiceNumber.length > 0 && invoiceNumber.length !== 4) {
      nextErrors.invoiceNumber = 'Must be exactly 4 digits.';
    }
    setErrors(nextErrors);
  }, [chequeNumber, accountNumber, invoiceNumber]);

  const selectedReminderTime = reminderTimeMode === 'custom' ? customTime : reminderTimeMode;

  // UI state
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  const standardTimes = ['08:00', '09:00', '10:00', '12:00', '14:00', '17:00', '20:00'];

  // If in Edit Mode, load cheque details
  useEffect(() => {
    if (editId) {
      const cheque = cheques.find(c => c.id === editId);
      if (cheque) {
        setDate(cheque.date);
        setChequeNumber(cheque.chequeNumber);
        setAccountNumber(cheque.accountNumber || '');
        setInvoiceNumber(cheque.invoiceNumber || '');
        setPartyName(cheque.partyName);
        setAmount(cheque.amount.toString());
        setStatus(cheque.status);
        setRemarks(cheque.remarks || '');
        setLateDate(cheque.lateDate || '');
        setReminders(cheque.reminders || []);
        
        const timeVal = cheque.reminderTime || '09:00';
        if (standardTimes.includes(timeVal)) {
          setReminderTimeMode(timeVal);
        } else {
          setReminderTimeMode('custom');
          setCustomTime(timeVal);
        }
      }
    } else {
      // If in Add Mode, load draft values
      if (draft.date) setDate(draft.date);
      setChequeNumber(draft.chequeNumber);
      setAccountNumber(draft.accountNumber || '');
      setInvoiceNumber(draft.invoiceNumber || '');
      setPartyName(draft.partyName);
      setAmount(draft.amount);
      setStatus(draft.status);
      setRemarks(draft.remarks);
      if (draft.lateDate) setLateDate(draft.lateDate);
      setReminders(draft.reminders || ['7_days', '3_days', '1_day', 'due_day', 'overdue']);
      
      const timeVal = draft.reminderTime || '09:00';
      if (standardTimes.includes(timeVal)) {
        setReminderTimeMode(timeVal);
      } else {
        setReminderTimeMode('custom');
        setCustomTime(timeVal);
      }
    }
  }, [editId]);

  // Sync state to draft (only when in Add Mode)
  useEffect(() => {
    if (!editId) {
      updateDraft({
        date,
        chequeNumber,
        accountNumber,
        partyName,
        amount,
        status,
        remarks,
        lateDate,
        reminders,
        reminderTime: selectedReminderTime,
        invoiceNumber
      });
    }
  }, [date, chequeNumber, accountNumber, partyName, amount, status, remarks, lateDate, reminders, selectedReminderTime, invoiceNumber, editId, updateDraft]);

  // Autocomplete Suggestions logic
  useEffect(() => {
    if (partyName.trim() === '') {
      setSuggestions([]);
      return;
    }
    const filtered = allParties.filter(
      p => p.toLowerCase().includes(partyName.toLowerCase()) && p.toLowerCase() !== partyName.toLowerCase()
    );
    setSuggestions(filtered);
  }, [partyName, allParties]);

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
    setPartyName(name);
    setShowSuggestions(false);
  };

  // Helper to handle date selection changes and compute automatic expiry dates
  const handleDateChange = (val: string) => {
    setDate(val);
    try {
      const d = new Date(val);
      d.setMonth(d.getMonth() + 3); // Standard 3 months expiry
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      setLateDate(`${y}-${m}-${day}`);
    } catch (err) {}
  };

  const handleReminderToggle = (type: Cheque['reminders'][number]) => {
    setReminders(prev => 
      prev.includes(type) ? prev.filter(r => r !== type) : [...prev, type]
    );
  };

  // Form Submit Handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!date) return showToast('Cheque date is required.', 'error');
    
    // Cheque Number: exactly 6 digits (numeric only)
    const cleanChequeNumber = chequeNumber.trim();
    if (!cleanChequeNumber) return showToast('Cheque number is required.', 'error');
    if (!/^\d{6}$/.test(cleanChequeNumber)) {
      return showToast('Cheque Number must be exactly 6 digits (numeric only).', 'error');
    }

    // Account Number: exactly 14 digits (numeric only)
    const cleanAccountNumber = accountNumber.trim();
    if (!cleanAccountNumber) return showToast('Account number is required.', 'error');
    if (!/^\d{14}$/.test(cleanAccountNumber)) {
      return showToast('Account Number must be exactly 14 digits (numeric only).', 'error');
    }

    // Invoice Number: exactly 4 digits (numeric only)
    const cleanInvoiceNumber = invoiceNumber.trim();
    if (!cleanInvoiceNumber) return showToast('Invoice number is required.', 'error');
    if (!/^\d{4}$/.test(cleanInvoiceNumber)) {
      return showToast('Invoice Number must be exactly 4 digits (numeric only).', 'error');
    }

    if (!partyName.trim()) return showToast('Party name is required.', 'error');
    if (!amount || parseFloat(amount) <= 0) return showToast('Please enter a valid positive amount.', 'error');
    if (!lateDate) return showToast('Late date for clearing is required.', 'error');
    if (!selectedReminderTime) return showToast('Reminder time is required.', 'error');

    // Late date must be after or equal to cheque date
    if (lateDate < date) {
      return showToast('Late date cannot be earlier than the cheque issue date.', 'error');
    }

    const chequeData = {
      date,
      chequeNumber: cleanChequeNumber,
      accountNumber: cleanAccountNumber,
      partyName: partyName.trim(),
      amount: parseFloat(amount),
      status,
      remarks: remarks.trim() || undefined,
      reminderTime: selectedReminderTime,
      lateDate,
      reminders,
      invoiceNumber: cleanInvoiceNumber
    };

    if (editId) {
      // Update Mode
      const success = updateCheque(editId, chequeData);
      if (success) {
        navigate('/cheques');
      }
    } else {
      // Create Mode
      const success = addCheque(chequeData);
      if (success) {
        clearForm();
        navigate('/cheques');
      }
    }
  };

  const clearForm = () => {
    setDate('2026-07-01');
    setChequeNumber('');
    setAccountNumber('');
    setInvoiceNumber('');
    setPartyName('');
    setAmount('');
    setStatus('Pending');
    setRemarks('');
    setLateDate('2026-10-01');
    setReminders(['7_days', '3_days', '1_day', 'due_day', 'overdue']);
    setReminderTimeMode('09:00');
    setCustomTime('09:00');
    if (!editId) {
      clearDraft();
    }
    showToast('Form cleared', 'info');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 900px) {
          .add-cheque-grid {
            grid-template-columns: 1fr !important;
          }
        }
        .suggestions-container {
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
        .reminders-group {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 0.85rem;
          margin-top: 0.5rem;
        }
        .reminder-checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
          cursor: pointer;
          user-select: none;
          padding: 0.5rem 0.75rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          transition: all var(--transition-fast);
        }
        .reminder-checkbox-label:hover {
          border-color: var(--emerald-primary);
          background-color: var(--surface-hover);
        }
        .reminder-checkbox-label.active {
          border-color: var(--emerald-primary);
          color: var(--emerald-primary);
          background-color: rgba(16, 185, 129, 0.04);
        }
      `}} />
      <div style={{ display: 'grid', gridTemplateColumns: 'inherit', gap: 'inherit' }}>
        
        {/* Full-width Form Card */}
        <Card 
          title={editId ? "Edit Cheque Entry" : "Add New Cheque Entry"} 
          subtitle={editId ? `Modifying reference Cheque Number: ${chequeNumber}` : "Record a newly issued cheque and configure active reminders"}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', flexWrap: 'wrap' }} className="add-cheque-grid">
              
              {/* Datepicker popup selection */}
              <DatePicker
                label="Date of Cheque"
                value={date}
                onChange={handleDateChange}
                required
              />

              {/* Cheque Number (Constrained to 6 digits) */}
              <Input
                label="Cheque Number (6 digits)"
                type="text"
                maxLength={6}
                value={chequeNumber}
                onChange={e => setChequeNumber(e.target.value.replace(/\D/g, ''))} 
                placeholder="e.g. 100231"
                icon={<Hash size={16} />}
                error={errors.chequeNumber}
                required
              />

              {/* Invoice Number (Constrained to 4 digits) */}
              <Input
                label="Invoice Number (4 digits)"
                type="text"
                maxLength={4}
                value={invoiceNumber}
                onChange={e => setInvoiceNumber(e.target.value.replace(/\D/g, ''))} 
                placeholder="e.g. 2088"
                icon={<Hash size={16} />}
                error={errors.invoiceNumber}
                required
              />

              {/* Account Number (Constrained to 14 digits) */}
              <Input
                label="Account Number (14 digits)"
                type="text"
                maxLength={14}
                value={accountNumber}
                onChange={e => setAccountNumber(e.target.value.replace(/\D/g, ''))} 
                placeholder="e.g. 50100123456789"
                icon={<Landmark size={16} />}
                error={errors.accountNumber}
                required
              />

              {/* Party Name */}
              <div style={{ position: 'relative' }} ref={suggestionRef}>
                <Input
                  label="Party Name (Payee)"
                  type="text"
                  value={partyName}
                  onChange={e => {
                    setPartyName(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="e.g. ABC Traders"
                  icon={<User size={16} />}
                  required
                />
                
                {showSuggestions && suggestions.length > 0 && (
                  <div className="suggestions-container">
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

              {/* Amount (Dollar icon replaced with Rupees indicator) */}
              <div style={{ position: 'relative' }}>
                <Input
                  label="Cheque Amount (₹)"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  icon={<span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)' }}>₹</span>}
                  required
                />
                {amount && !isNaN(parseFloat(amount)) && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', position: 'absolute', right: '10px', bottom: '-18px' }}>
                    Formatted: ₹{parseFloat(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                )}
              </div>

              {/* Status */}
              <div className="form-group">
                <label className="form-label">Payment Status</label>
                <select
                  className="form-input"
                  value={status}
                  onChange={e => setStatus(e.target.value as 'Pending' | 'Paid')}
                  style={{ width: '100%', height: '42px', padding: '0 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                >
                  <option value="Pending">Pending (Unpaid)</option>
                  <option value="Paid">Paid (Cleared)</option>
                </select>
              </div>

              {/* Expiry Date Datepicker selection */}
              <DatePicker
                label="Expiry / Late Passing Date"
                value={lateDate}
                onChange={setLateDate}
                required
              />

              {/* Remarks */}
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <FileText size={16} /> Remarks (Optional)
                </label>
                <textarea
                  className="form-input"
                  value={remarks}
                  onChange={e => setRemarks(e.target.value)}
                  placeholder="Provide any additional details or invoice numbers..."
                  style={{ width: '100%', minHeight: '80px', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }}
                />
              </div>

              {/* Multiple Reminder Milestones Section */}
              <div style={{ gridColumn: 'span 2', marginTop: '0.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 650, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Bell size={16} style={{ color: 'var(--warning-primary)' }} /> Configure Multiple Reminders
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                  Choose which milestones should trigger in-app popup reminder alerts.
                </p>

                <div className="reminders-group">
                  <label className={`reminder-checkbox-label ${reminders.includes('7_days') ? 'active' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={reminders.includes('7_days')}
                      onChange={() => handleReminderToggle('7_days')}
                      style={{ display: 'none' }}
                    />
                    <span>7 Days Before</span>
                  </label>

                  <label className={`reminder-checkbox-label ${reminders.includes('3_days') ? 'active' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={reminders.includes('3_days')}
                      onChange={() => handleReminderToggle('3_days')}
                      style={{ display: 'none' }}
                    />
                    <span>3 Days Before</span>
                  </label>

                  <label className={`reminder-checkbox-label ${reminders.includes('1_day') ? 'active' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={reminders.includes('1_day')}
                      onChange={() => handleReminderToggle('1_day')}
                      style={{ display: 'none' }}
                    />
                    <span>1 Day Before</span>
                  </label>

                  <label className={`reminder-checkbox-label ${reminders.includes('due_day') ? 'active' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={reminders.includes('due_day')}
                      onChange={() => handleReminderToggle('due_day')}
                      style={{ display: 'none' }}
                    />
                    <span>Due Today</span>
                  </label>

                  <label className={`reminder-checkbox-label ${reminders.includes('overdue') ? 'active' : ''}`}>
                    <input 
                      type="checkbox" 
                      checked={reminders.includes('overdue')}
                      onChange={() => handleReminderToggle('overdue')}
                      style={{ display: 'none' }}
                    />
                    <span>Overdue</span>
                  </label>
                </div>
              </div>

              {/* Comfortable Reminder Time Selector */}
              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={16} /> Choose Comfortable Reminder Time
                </label>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    className="form-input"
                    value={reminderTimeMode}
                    onChange={e => {
                      setReminderTimeMode(e.target.value);
                      if (e.target.value !== 'custom') {
                        setCustomTime(e.target.value);
                      }
                    }}
                    style={{ flex: 1, minWidth: '200px', height: '42px', padding: '0 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                  >
                    <option value="08:00">08:00 AM (Early Alert)</option>
                    <option value="09:00">09:00 AM (Morning Alert)</option>
                    <option value="10:00">10:00 AM (Standard Alert)</option>
                    <option value="12:00">12:00 PM (Mid Day Alert)</option>
                    <option value="14:00">02:00 PM (Afternoon Alert)</option>
                    <option value="17:00">05:00 PM (Close of Business)</option>
                    <option value="20:00">08:00 PM (Evening Review)</option>
                    <option value="custom">Custom Time...</option>
                  </select>

                  {reminderTimeMode === 'custom' && (
                    <input
                      type="time"
                      className="form-input"
                      value={customTime}
                      onChange={e => setCustomTime(e.target.value)}
                      style={{ width: '150px', height: '42px', padding: '0 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    />
                  )}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Alerts will trigger starting at this local hour on the matched milestone dates.
                </span>
              </div>

            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1rem 0' }} />

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Button type="submit" variant="primary" style={{ minWidth: '150px', gap: '0.5rem' }}>
                <Save size={16} /> {editId ? "Save Changes" : "Save Cheque"}
              </Button>
              <Button type="button" variant="outline" onClick={clearForm} style={{ gap: '0.5rem' }}>
                <RefreshCw size={16} /> Clear Form
              </Button>
              {editId && (
                <Button type="button" variant="ghost" onClick={() => navigate('/cheques')} style={{ marginLeft: 'auto', border: '1px solid var(--border-color)' }}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AddCheque;
