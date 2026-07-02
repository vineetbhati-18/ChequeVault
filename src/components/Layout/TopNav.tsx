import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useCheques } from '../../context/ChequeContext';
import { Menu, Sun, Moon, Bell, CheckCircle2, ChevronRight } from 'lucide-react';
import './Layout.css';

interface TopNavProps {
  onToggleSidebar: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onToggleSidebar }) => {
  const { theme, toggleTheme } = useTheme();
  const { currentUser } = useAuth();
  const { dueReminders, toggleChequeStatus, dismissReminder } = useCheques();
  const location = useLocation();

  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) {
        setBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Determine page title based on path
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard Overview';
    if (path === '/add-cheque') return 'Register Cheque';
    if (path === '/cheques') return 'Cheque Registry';
    if (path === '/party-records') return 'Party Audit';
    if (path === '/reminders') return 'Reminders Console';
    if (path === '/reports') return 'Analytics & Reports';
    if (path === '/settings') return 'Portal Settings';
    if (path === '/profile') return 'User Profile';
    return 'CMS Portal';
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <header className="topnav">
      <div className="topnav-left">
        <button className="menu-toggle" onClick={onToggleSidebar} aria-label="Toggle menu">
          <Menu size={22} />
        </button>
        <h1 className="page-title">{getPageTitle()}</h1>
      </div>

      <div className="topnav-right">

        {/* Notifications Bell */}
        <div ref={bellRef} style={{ position: 'relative' }}>
          <button 
            className="theme-toggle-btn" 
            onClick={() => setBellOpen(!bellOpen)}
            style={{ position: 'relative' }}
            title="Notification Alerts"
          >
            <Bell size={18} />
            {dueReminders.length > 0 && (
              <span 
                style={{ 
                  position: 'absolute', 
                  top: '-4px', 
                  right: '-4px', 
                  width: '8px', 
                  height: '8px', 
                  backgroundColor: 'var(--danger-primary)', 
                  borderRadius: '50%',
                  boxShadow: '0 0 0 2px var(--bg-secondary)'
                }} 
              />
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {bellOpen && (
            <div 
              style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                right: 0,
                width: '320px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-premium)',
                zIndex: 200,
                overflow: 'hidden',
                animation: 'fadeIn var(--transition-fast) forwards',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Due Cheque Alerts</span>
                {dueReminders.length > 0 && (
                  <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger-primary)', padding: '0.15rem 0.45rem', borderRadius: '10px', fontWeight: 600 }}>
                    {dueReminders.length} Due Today
                  </span>
                )}
              </div>
              
              <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {dueReminders.length === 0 ? (
                  <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <CheckCircle2 size={32} style={{ color: 'var(--emerald-primary)', marginBottom: '0.5rem', opacity: 0.8 }} />
                    <p style={{ fontSize: '0.85rem', fontWeight: 500 }}>No outstanding due cheques today!</p>
                  </div>
                ) : (
                  dueReminders.map(cheque => (
                    <div 
                      key={cheque.id} 
                      style={{ 
                        padding: '0.85rem 1rem', 
                        borderBottom: '1px solid var(--border-color)', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '0.25rem',
                        transition: 'background-color var(--transition-fast)'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{cheque.partyName}</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--danger-primary)', fontFamily: 'Outfit, sans-serif' }}>
                          ₹{cheque.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        Cheque: {cheque.chequeNumber}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                        <button 
                          onClick={() => toggleChequeStatus(cheque.id)}
                          style={{
                            padding: '0.2rem 0.5rem',
                            fontSize: '0.7rem',
                            borderRadius: '4px',
                            border: 'none',
                            backgroundColor: 'var(--emerald-primary)',
                            color: '#ffffff',
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                        >
                          Mark Paid
                        </button>
                        <button 
                          onClick={() => dismissReminder(cheque.id)}
                          style={{
                            padding: '0.2rem 0.5rem',
                            fontSize: '0.7rem',
                            borderRadius: '4px',
                            border: '1px solid var(--border-color)',
                            backgroundColor: 'transparent',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontWeight: 500
                          }}
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
                <Link 
                  to="/reminders" 
                  onClick={() => setBellOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.25rem',
                    padding: '0.75rem',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--emerald-primary)',
                    textDecoration: 'none'
                  }}
                >
                  Go to Reminders Dashboard <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button 
          className="theme-toggle-btn" 
          onClick={toggleTheme} 
          aria-label="Toggle theme"
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* User Profile Badge */}
        {currentUser && (
          <Link to="/profile" className="user-profile-badge">
            <div 
              className="avatar-circle"
              style={{ backgroundColor: currentUser.photoURL || 'var(--emerald-primary)' }}
            >
              {getInitials(currentUser.displayName)}
            </div>
            <span className="profile-name">
              {currentUser.displayName.split(' ')[0]}
            </span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default TopNav;
