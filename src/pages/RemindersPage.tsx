import React, { useMemo } from 'react';
import { useCheques } from '../context/ChequeContext';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { 
  Bell, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  CheckSquare 
} from 'lucide-react';

export const RemindersPage: React.FC = () => {
  const { 
    cheques, 
    dueReminders, 
    toggleChequeStatus, 
    dismissReminder, 
    snoozeReminder 
  } = useCheques();

  // Get current date string YYYY-MM-DD
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }, []);

  // 1. Due Reminders (Today or past due, Pending status, not dismissed)
  const activeRemindersList = useMemo(() => {
    return dueReminders;
  }, [dueReminders]);

  // 2. Upcoming Reminders (Future pending cheques)
  const upcomingRemindersList = useMemo(() => {
    return cheques.filter(c => {
      if (c.status !== 'Pending') return false;
      return !dueReminders.some(r => r.id === c.id);
    }).sort((a, b) => a.date.localeCompare(b.date));
  }, [cheques, dueReminders]);

  // 3. Actioned/Completed Reminders (Paid cheques or dismissed cheques)
  const completedRemindersList = useMemo(() => {
    return cheques.filter(c => {
      return c.status === 'Paid' || (c.status === 'Pending' && c.lastDismissedDate === todayStr);
    }).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  }, [cheques, todayStr]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Overview Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <Card hoverable>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-primary)' }}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Due / Overdue Alerts</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'Outfit, sans-serif' }}>
                {activeRemindersList.length} Active
              </h4>
            </div>
          </div>
        </Card>
        
        <Card hoverable>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning-primary)' }}>
              <Clock size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Upcoming Alerts</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'Outfit, sans-serif' }}>
                {upcomingRemindersList.length} Scheduled
              </h4>
            </div>
          </div>
        </Card>

        <Card hoverable>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', borderRadius: '50%', backgroundColor: 'rgba(22, 163, 74, 0.1)', color: 'var(--emerald-primary)' }}>
              <CheckCircle2 size={24} />
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Resolved Reminders</span>
              <h4 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.15rem', fontFamily: 'Outfit, sans-serif' }}>
                {cheques.filter(c => c.status === 'Paid').length} Cleared
              </h4>
            </div>
          </div>
        </Card>
      </div>

      {/* 1. Due Today and Overdue Section */}
      <Card 
        title="Immediate Payment Alerts" 
        subtitle="Outstanding cheques whose reminder alarms are due today or overdue"
      >
        {activeRemindersList.length === 0 ? (
          <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <CheckCircle2 size={40} style={{ color: 'var(--emerald-primary)', marginBottom: '0.75rem', opacity: 0.8 }} />
            <h4 style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 650 }}>No Due Payments</h4>
            <p style={{ fontSize: '0.85rem', marginTop: '0.15rem' }}>All reminder schedules are up to date. Good job!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {activeRemindersList.map(cheque => (
              <div 
                key={cheque.id} 
                className="animate-fade-in"
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '1.25rem', 
                  borderRadius: 'var(--radius-lg)', 
                  backgroundColor: 'var(--bg-primary)', 
                  border: '1px solid var(--border-color)',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ padding: '0.65rem', borderRadius: '50%', backgroundColor: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger-primary)' }}>
                    <Bell size={20} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {cheque.partyName}
                    </h4>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      <span>Cheque: <strong style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, monospace' }}>{cheque.chequeNumber}</strong></span>
                      <span>•</span>
                      <span>A/C: <strong style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, monospace' }}>{cheque.accountNumber}</strong></span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Calendar size={12} /> Date: <strong style={{ color: 'var(--text-secondary)' }}>{cheque.date}</strong>
                      </span>
                      <span>•</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Clock size={12} /> Time: {cheque.reminderTime}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '1.35rem', fontWeight: 750, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                    ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Button 
                      variant="primary" 
                      size="sm" 
                      style={{ gap: '0.25rem' }}
                      onClick={() => toggleChequeStatus(cheque.id)}
                    >
                      <CheckSquare size={14} /> Clear Paid
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => snoozeReminder(cheque.id, 60)} // snooze 60m
                    >
                      Snooze 1h
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      style={{ border: '1px solid var(--border-color)' }}
                      onClick={() => dismissReminder(cheque.id)}
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Upcoming Scheduled Reminders Section */}
      <Card 
        title="Upcoming Alarm Schedules" 
        subtitle="Future pending cheque reminder triggers"
      >
        {upcomingRemindersList.length === 0 ? (
          <p style={{ padding: '1.5rem 0', fontStyle: 'italic', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No upcoming reminders scheduled.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {upcomingRemindersList.map(cheque => (
              <div 
                key={cheque.id} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '1rem 1.25rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--border-color)',
                  flexWrap: 'wrap',
                  gap: '1rem'
                }}
              >
                <div>
                  <h5 style={{ fontSize: '0.9rem', fontWeight: 650, color: 'var(--text-primary)', margin: 0 }}>
                    {cheque.partyName}
                  </h5>
                  <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                    <span>Cheque: <strong style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, monospace' }}>{cheque.chequeNumber}</strong></span>
                    <span>•</span>
                    <span>A/C: <strong style={{ color: 'var(--text-secondary)', fontFamily: 'Outfit, monospace' }}>{cheque.accountNumber}</strong></span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Calendar size={10} /> Cheque Date: {cheque.date}</span>
                    <span>•</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Clock size={10} /> Alert Time: {cheque.reminderTime}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                    ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => toggleChequeStatus(cheque.id)}
                    >
                      Clear Paid
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 3. Resolved / Completed Reminders Section */}
      <Card 
        title="Resolved / Dismissed Reminders" 
        subtitle="Recent reminder records that have been paid or dismissed"
      >
        {completedRemindersList.length === 0 ? (
          <p style={{ padding: '1.5rem 0', fontStyle: 'italic', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No resolved reminders recorded.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', opacity: 0.8 }}>
            {completedRemindersList.map(cheque => (
              <div 
                key={cheque.id} 
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '0.75rem 1.25rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-primary)',
                  fontSize: '0.85rem'
                }}
              >
                <div>
                  <span style={{ fontWeight: 600, color: 'var(--text-muted)', textDecoration: cheque.status === 'Paid' ? 'line-through' : 'none' }}>
                    {cheque.partyName}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
                    ({cheque.chequeNumber} • A/C: {cheque.accountNumber})
                  </span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ fontWeight: 650, color: 'var(--text-muted)', fontFamily: 'Outfit' }}>
                    ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span 
                    style={{ 
                      fontSize: '0.7rem', 
                      fontWeight: 600, 
                      padding: '0.1rem 0.4rem', 
                      borderRadius: '4px',
                      backgroundColor: cheque.status === 'Paid' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(148, 163, 184, 0.1)',
                      color: cheque.status === 'Paid' ? 'var(--emerald-primary)' : 'var(--text-muted)'
                    }}
                  >
                    {cheque.status === 'Paid' ? 'Cleared' : 'Dismissed'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
      
    </div>
  );
};

export default RemindersPage;
