import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';

export interface Cheque {
  id: string;
  date: string; // YYYY-MM-DD
  chequeNumber: string; // unique (6 digits)
  accountNumber: string; // 14 digits
  partyName: string;
  amount: number;
  status: 'Pending' | 'Paid';
  remarks?: string;
  reminderTime: string; // HH:MM
  lateDate: string; // YYYY-MM-DD
  reminders: ('7_days' | '3_days' | '1_day' | 'due_day' | 'overdue')[];
  lastDismissedDate?: string; // YYYY-MM-DD
  lastSnoozedTime?: number; // ms timestamp
  invoiceNumber?: string; // 4 digits
}

interface DraftCheque {
  date: string;
  chequeNumber: string;
  accountNumber: string;
  partyName: string;
  amount: string;
  status: 'Pending' | 'Paid';
  remarks: string;
  reminderTime: string;
  lateDate: string;
  reminders: ('7_days' | '3_days' | '1_day' | 'due_day' | 'overdue')[];
  invoiceNumber: string; // 4 digits
}

interface ChequeContextType {
  cheques: Cheque[];
  recentParties: string[];
  allParties: string[];
  dueReminders: Cheque[];
  addCheque: (cheque: Omit<Cheque, 'id'>) => boolean;
  updateCheque: (id: string, cheque: Partial<Cheque>) => boolean;
  deleteCheque: (id: string) => void;
  toggleChequeStatus: (id: string) => void;
  dismissReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes?: number) => void;
  draft: DraftCheque;
  updateDraft: (draft: Partial<DraftCheque>) => void;
  clearDraft: () => void;
  resetAllData: () => void;
  clearAllData: () => void;
}

const ChequeContext = createContext<ChequeContextType | undefined>(undefined);

// Initial mock data
const INITIAL_CHEQUES: Cheque[] = [
  {
    id: 'ch_1',
    date: '2026-06-25',
    chequeNumber: '100231',
    accountNumber: '50100123456789',
    partyName: 'ABC Traders',
    amount: 15400,
    status: 'Paid',
    remarks: 'Invoice #INV-2026-88',
    reminderTime: '09:00',
    lateDate: '2026-09-25',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    lastDismissedDate: '2026-06-25',
    invoiceNumber: '2088',
  },
  {
    id: 'ch_2',
    date: '2026-07-01', // Today
    chequeNumber: '100232',
    accountNumber: '50100123456780',
    partyName: 'XYZ Logistics LLC',
    amount: 8750,
    status: 'Pending',
    remarks: 'Shipment clearances',
    reminderTime: '10:00',
    lateDate: '2026-10-01',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    invoiceNumber: '5512',
  },
  {
    id: 'ch_3',
    date: '2026-07-02', // Tomorrow
    chequeNumber: '100233',
    accountNumber: '30200987654321',
    partyName: 'Apex Retailers',
    amount: 22000,
    status: 'Pending',
    remarks: 'Quarterly rent payment',
    reminderTime: '11:30',
    lateDate: '2026-10-02',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    invoiceNumber: '8901',
  },
  {
    id: 'ch_4',
    date: '2026-06-28',
    chequeNumber: '100234',
    accountNumber: '30200987654322',
    partyName: 'Apex Retailers',
    amount: 1250,
    status: 'Paid',
    remarks: 'Office supplies',
    reminderTime: '14:00',
    lateDate: '2026-09-28',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    lastDismissedDate: '2026-06-28',
    invoiceNumber: '1120',
  },
  {
    id: 'ch_5',
    date: '2026-07-15',
    chequeNumber: '100235',
    accountNumber: '10090283746501',
    partyName: 'Global Tech Utilities',
    amount: 3400,
    status: 'Pending',
    remarks: 'Server hosting annual subscription',
    reminderTime: '15:00',
    lateDate: '2026-10-15',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    invoiceNumber: '9034',
  },
  {
    id: 'ch_6',
    date: '2026-07-01', // Today
    chequeNumber: '100236',
    accountNumber: '50100123456789',
    partyName: 'ABC Traders',
    amount: 12500,
    status: 'Pending',
    remarks: 'Batch-3 raw materials',
    reminderTime: '18:00',
    lateDate: '2026-10-01',
    reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
    invoiceNumber: '4452',
  }
];

const INITIAL_DRAFT: DraftCheque = {
  date: '',
  chequeNumber: '',
  accountNumber: '',
  partyName: '',
  amount: '',
  status: 'Pending',
  remarks: '',
  reminderTime: '09:00',
  lateDate: '',
  reminders: ['7_days', '3_days', '1_day', 'due_day', 'overdue'],
  invoiceNumber: '',
};

export const ChequeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cheques, setCheques] = useState<Cheque[]>([]);
  const [dueReminders, setDueReminders] = useState<Cheque[]>([]);
  const [draft, setDraft] = useState<DraftCheque>(INITIAL_DRAFT);
  const { showToast } = useToast();

  // Load cheques and draft on mount
  useEffect(() => {
    const saved = localStorage.getItem('cms_cheques');
    if (saved) {
      try {
        setCheques(JSON.parse(saved));
      } catch (e) {
        setCheques(INITIAL_CHEQUES);
      }
    } else {
      setCheques(INITIAL_CHEQUES);
      localStorage.setItem('cms_cheques', JSON.stringify(INITIAL_CHEQUES));
    }

    const savedDraft = localStorage.getItem('cms_cheque_draft');
    if (savedDraft) {
      try {
        setDraft(JSON.parse(savedDraft));
      } catch (e) {}
    }
  }, []);

  // Sync cheques with localStorage
  const saveCheques = (updatedCheques: Cheque[]) => {
    setCheques(updatedCheques);
    localStorage.setItem('cms_cheques', JSON.stringify(updatedCheques));
  };

  // Draft updates
  const updateDraft = useCallback((updatedFields: Partial<DraftCheque>) => {
    setDraft(prev => {
      const next = { ...prev, ...updatedFields };
      localStorage.setItem('cms_cheque_draft', JSON.stringify(next));
      return next;
    });
  }, []);

  const clearDraft = useCallback(() => {
    setDraft(INITIAL_DRAFT);
    localStorage.removeItem('cms_cheque_draft');
  }, []);

  // Derived properties
  const allParties = React.useMemo(() => {
    const parties = cheques.map(c => c.partyName.trim());
    return Array.from(new Set(parties)).filter(p => p !== '');
  }, [cheques]);

  const recentParties = React.useMemo(() => {
    const sorted = [...cheques].sort((a, b) => b.date.localeCompare(a.date));
    const list: string[] = [];
    for (const c of sorted) {
      const name = c.partyName.trim();
      if (name && !list.includes(name)) {
        list.push(name);
      }
      if (list.length >= 5) break;
    }
    return list;
  }, [cheques]);

  // Check for active multiple reminders
  const checkReminders = useCallback(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const todayStr = `${y}-${m}-${d}`;
    const nowTimeStr = now.toTimeString().split(' ')[0].substring(0, 5); // HH:MM
    const currentTimestamp = now.getTime();

    const getDiffDays = (dateStr1: string, dateStr2: string) => {
      const d1 = new Date(dateStr1);
      const d2 = new Date(dateStr2);
      d1.setHours(0, 0, 0, 0);
      d2.setHours(0, 0, 0, 0);
      const diffMs = d1.getTime() - d2.getTime();
      return Math.round(diffMs / (1000 * 60 * 60 * 24));
    };

    const due = cheques.filter(cheque => {
      if (cheque.status !== 'Pending') return false;

      // Check snooze
      if (cheque.lastSnoozedTime && cheque.lastSnoozedTime > currentTimestamp) {
        return false;
      }

      // Check if already dismissed today
      if (cheque.lastDismissedDate === todayStr) {
        return false;
      }

      const diffDays = getDiffDays(cheque.date, todayStr);
      const enabled = cheque.reminders || [];

      let trigger = false;
      if (diffDays === 7 && enabled.includes('7_days')) trigger = true;
      else if (diffDays === 3 && enabled.includes('3_days')) trigger = true;
      else if (diffDays === 1 && enabled.includes('1_day')) trigger = true;
      else if (diffDays === 0 && enabled.includes('due_day')) trigger = true;
      else if (diffDays < 0 && enabled.includes('overdue')) trigger = true;

      if (trigger) {
        return nowTimeStr >= cheque.reminderTime;
      }

      return false;
    });

    setDueReminders(prev => {
      const prevIds = prev.map(p => p.id + '_' + (p.lastSnoozedTime || 0)).join(',');
      const currentIds = due.map(p => p.id + '_' + (p.lastSnoozedTime || 0)).join(',');
      if (prevIds === currentIds) return prev;
      return due;
    });
  }, [cheques]);

  // Periodically check reminders
  useEffect(() => {
    checkReminders();
    const interval = setInterval(checkReminders, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [checkReminders]);

  // Actions
  const addCheque = useCallback((newCheque: Omit<Cheque, 'id'>) => {
    // Duplicate check
    const isDuplicate = cheques.some(c => c.chequeNumber.trim() === newCheque.chequeNumber.trim());
    if (isDuplicate) {
      showToast(`Cheque number "${newCheque.chequeNumber}" already exists!`, 'error');
      return false;
    }

    const cheque: Cheque = {
      ...newCheque,
      id: 'ch_' + Math.random().toString(36).substring(2, 9),
    };

    saveCheques([cheque, ...cheques]);
    showToast('Cheque added successfully!', 'success');
    clearDraft();
    return true;
  }, [cheques, showToast, clearDraft]);

  const updateCheque = useCallback((id: string, updatedFields: Partial<Cheque>) => {
    if (updatedFields.chequeNumber) {
      const isDuplicate = cheques.some(c => c.id !== id && c.chequeNumber.trim() === updatedFields.chequeNumber?.trim());
      if (isDuplicate) {
        showToast(`Cheque number "${updatedFields.chequeNumber}" already exists!`, 'error');
        return false;
      }
    }

    const updated = cheques.map(c => {
      if (c.id === id) {
        const next = { ...c, ...updatedFields };
        if (updatedFields.reminderTime || updatedFields.reminders) {
          next.lastDismissedDate = undefined;
          next.lastSnoozedTime = undefined;
        }
        return next;
      }
      return c;
    });

    saveCheques(updated);
    showToast('Cheque updated successfully!', 'success');
    return true;
  }, [cheques, showToast]);

  const deleteCheque = useCallback((id: string) => {
    const updated = cheques.filter(c => c.id !== id);
    saveCheques(updated);
    showToast('Cheque deleted successfully!', 'warning');
  }, [cheques, showToast]);

  const toggleChequeStatus = useCallback((id: string) => {
    const updated = cheques.map(c => {
      if (c.id === id) {
        const nextStatus: 'Pending' | 'Paid' = c.status === 'Pending' ? 'Paid' : 'Pending';
        return {
          ...c,
          status: nextStatus,
          lastDismissedDate: nextStatus === 'Paid' ? '9999-12-31' : undefined,
          lastSnoozedTime: undefined,
        };
      }
      return c;
    });

    saveCheques(updated);
    const item = cheques.find(c => c.id === id);
    if (item) {
      const action = item.status === 'Pending' ? 'Paid' : 'Pending';
      showToast(`Cheque ${item.chequeNumber} marked as ${action}!`, 'success');
    }
  }, [cheques, showToast]);

  const dismissReminder = useCallback((id: string) => {
    const now = new Date();
    const todayStr = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    const updated = cheques.map(c => {
      if (c.id === id) {
        return { ...c, lastDismissedDate: todayStr };
      }
      return c;
    });
    saveCheques(updated);
    showToast('Reminder dismissed for today', 'info');
  }, [cheques, showToast]);

  const snoozeReminder = useCallback((id: string, minutes: number = 60) => {
    const snoozeTimeMs = Date.now() + minutes * 60 * 1000;
    const updated = cheques.map(c => {
      if (c.id === id) {
        return { ...c, lastSnoozedTime: snoozeTimeMs };
      }
      return c;
    });
    saveCheques(updated);
    showToast(`Reminder snoozed for ${minutes} minutes`, 'info');
  }, [cheques, showToast]);

  const resetAllData = useCallback(() => {
    saveCheques(INITIAL_CHEQUES);
    clearDraft();
    showToast('All app data has been reset to default mock records.', 'info');
  }, [showToast, clearDraft]);

  const clearAllData = useCallback(() => {
    saveCheques([]);
    clearDraft();
    showToast('All cheque records have been cleared.', 'warning');
  }, [showToast, clearDraft]);

  return (
    <ChequeContext.Provider
      value={{
        cheques,
        recentParties,
        allParties,
        dueReminders,
        addCheque,
        updateCheque,
        deleteCheque,
        toggleChequeStatus,
        dismissReminder,
        snoozeReminder,
        draft,
        updateDraft,
        clearDraft,
        resetAllData,
        clearAllData,
      }}
    >
      {children}
    </ChequeContext.Provider>
  );
};

export const useCheques = () => {
  const context = useContext(ChequeContext);
  if (!context) throw new Error('useCheques must be used within ChequeProvider');
  return context;
};
