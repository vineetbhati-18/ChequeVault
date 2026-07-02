import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCheques } from '../../context/ChequeContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  FileSpreadsheet, 
  Users, 
  Bell, 
  BarChart3, 
  Settings, 
  User, 
  LogOut, 
  Landmark 
} from 'lucide-react';
import './Layout.css';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const { showToast } = useToast();
  const { dueReminders, cheques } = useCheques();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Logged out successfully', 'success');
      navigate('/login');
    } catch (error) {
      showToast('Failed to log out', 'error');
    }
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { label: 'Add Cheque', path: '/add-cheque', icon: <PlusCircle size={18} /> },
    { label: 'Cheque Registry', path: '/cheques', icon: <FileSpreadsheet size={18} /> },
    { label: 'Party Records', path: '/party-records', icon: <Users size={18} /> },
    { 
      label: 'Reminders', 
      path: '/reminders', 
      icon: <Bell size={18} />, 
      badge: dueReminders.length > 0 ? dueReminders.length : undefined 
    },
    { label: 'Reports', path: '/reports', icon: <BarChart3 size={18} /> },
    { label: 'Settings', path: '/settings', icon: <Settings size={18} /> },
    { label: 'Profile', path: '/profile', icon: <User size={18} /> },
  ];

  // Quick statistics
  const pendingCheques = cheques.filter(c => c.status === 'Pending');
  const pendingTotal = pendingCheques.reduce((sum, c) => sum + c.amount, 0);

  return (
    <>
      <div className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-logo-container">
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              backgroundColor: 'var(--emerald-primary)', 
              color: '#ffffff', 
              padding: '0.45rem', 
              borderRadius: '8px' 
            }}
          >
            <Landmark size={20} />
          </div>
          <span 
            style={{ 
              fontFamily: 'Outfit, sans-serif', 
              fontSize: '1.2rem', 
              fontWeight: 700, 
              letterSpacing: '-0.02em',
              background: 'linear-gradient(to right, #ffffff, var(--navy-accent))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            ChequeVault
          </span>
        </div>

        <nav className="sidebar-menu">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              className={({ isActive }) => 
                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
              }
              onClick={onClose}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span 
                  style={{ 
                    marginLeft: 'auto', 
                    fontSize: '0.7rem', 
                    backgroundColor: 'var(--danger-primary)', 
                    color: '#ffffff',
                    padding: '0.1rem 0.45rem', 
                    borderRadius: '10px',
                    fontWeight: 700,
                    animation: 'pulse-danger 2s infinite',
                    boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)'
                  }}
                >
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Quick Summary widget in Sidebar */}
        {pendingCheques.length > 0 && (
          <div 
            style={{
              padding: '1rem',
              margin: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              fontSize: '0.8rem'
            }}
          >
            <div style={{ color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Outstanding Amount</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--warning-primary)', fontFamily: 'Outfit, sans-serif' }}>
              ₹{pendingTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.15rem' }}>
              For {pendingCheques.length} pending cheques
            </div>
          </div>
        )}

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
      
      {/* Mobile drawer overlay backdrop */}
      {isOpen && (
        <div className="sidebar-backdrop" onClick={onClose} />
      )}
    </>
  );
};

export default Sidebar;
