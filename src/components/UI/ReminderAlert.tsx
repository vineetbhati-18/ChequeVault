import React from 'react';
import { useCheques } from '../../context/ChequeContext';
import { AlertTriangle, Clock, CheckCircle2, X } from 'lucide-react';
import Button from './Button';

export const ReminderAlert: React.FC = () => {
  const { dueReminders, toggleChequeStatus, snoozeReminder, dismissReminder } = useCheques();

  // If no reminders are due, render nothing
  if (dueReminders.length === 0) return null;

  // Show only the first due reminder to handle "one-by-one" display
  const currentReminder = dueReminders[0];

  return (
    <div 
      className="overlay" 
      style={{ 
        zIndex: 2000, 
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(6px)'
      }}
    >
      <div 
        className="card animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '480px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-premium)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          padding: '1.75rem',
          position: 'relative'
        }}
      >
        {/* Warning Indicator Icon */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
          <div 
            style={{ 
              padding: '0.75rem', 
              borderRadius: '50%', 
              backgroundColor: 'rgba(245, 158, 11, 0.1)', 
              color: 'var(--warning-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <AlertTriangle size={24} style={{ animation: 'pulse-warning 1.5s infinite' }} />
          </div>

          <div style={{ flex: 1 }}>
            <h3 
              style={{ 
                fontFamily: 'Outfit, sans-serif', 
                fontSize: '1.25rem', 
                fontWeight: 700, 
                color: 'var(--text-primary)', 
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              Cheque Payment Due
              {dueReminders.length > 1 && (
                <span 
                  style={{ 
                    fontSize: '0.7rem', 
                    fontWeight: 600, 
                    backgroundColor: 'var(--bg-primary)', 
                    border: '1px solid var(--border-color)',
                    padding: '0.15rem 0.5rem', 
                    borderRadius: 'var(--radius-full)',
                    color: 'var(--text-secondary)'
                  }}
                >
                  1 of {dueReminders.length}
                </span>
              )}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              A cheque transaction is due for payment processing.
            </p>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.25rem 0' }} />

        {/* Cheque Info Block */}
        <div 
          style={{ 
            backgroundColor: 'var(--bg-primary)', 
            border: '1px solid var(--border-color)', 
            borderRadius: 'var(--radius-md)', 
            padding: '1rem',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0.75rem',
            fontSize: '0.85rem',
            marginBottom: '1.5rem'
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Party Name</div>
            <strong style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{currentReminder.partyName}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Amount</div>
            <strong style={{ color: 'var(--emerald-primary)', fontSize: '1rem', fontFamily: 'Outfit, sans-serif' }}>
              ₹{currentReminder.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Cheque Number</div>
            <strong style={{ color: 'var(--text-secondary)' }}>{currentReminder.chequeNumber}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Account Number</div>
            <strong style={{ color: 'var(--text-secondary)' }}>{currentReminder.accountNumber}</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Milestone Alert</div>
            <strong style={{ color: 'var(--warning-primary)' }}>
              {(() => {
                const today = new Date().toISOString().split('T')[0];
                const diff = Math.round((new Date(currentReminder.date).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24));
                if (diff === 7) return '7 Days Before';
                if (diff === 3) return '3 Days Before';
                if (diff === 1) return '1 Day Before';
                if (diff === 0) return 'Due Today';
                if (diff < 0) return 'Overdue';
                return 'Upcoming';
              })()}
            </strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)' }}>Late Passing Date</div>
            <strong style={{ color: 'var(--danger-primary)' }}>{currentReminder.lateDate}</strong>
          </div>
          {currentReminder.remarks && (
            <div style={{ gridColumn: 'span 2' }}>
              <div style={{ color: 'var(--text-muted)' }}>Remarks</div>
              <p style={{ color: 'var(--text-secondary)', margin: 0, fontStyle: 'italic' }}>{currentReminder.remarks}</p>
            </div>
          )}
        </div>

        {/* Actions Button Group */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <Button 
            variant="primary" 
            style={{ width: '100%', gap: '0.5rem' }} 
            onClick={() => toggleChequeStatus(currentReminder.id)}
          >
            <CheckCircle2 size={16} /> Mark as Paid
          </Button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <Button 
              variant="outline" 
              style={{ gap: '0.5rem' }}
              onClick={() => snoozeReminder(currentReminder.id, 60)} // Remind in 60 mins
            >
              <Clock size={16} /> Remind Later
            </Button>
            <Button 
              variant="ghost" 
              style={{ border: '1px solid var(--border-color)', gap: '0.5rem' }}
              onClick={() => dismissReminder(currentReminder.id)}
            >
              <X size={16} /> Dismiss
            </Button>
          </div>
        </div>

        {/* Pulse Animations injected locally */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes pulse-warning {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.08); }
          }
          @keyframes pulse-danger {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}} />
      </div>
    </div>
  );
};

export default ReminderAlert;
