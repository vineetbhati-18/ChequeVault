import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopNav from './TopNav';
import ReminderAlert from '../UI/ReminderAlert';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="layout-container">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
      
      <div className="main-wrapper">
        <TopNav onToggleSidebar={toggleSidebar} />
        <main className="page-content" style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - var(--topnav-height))' }}>
          <div style={{ flex: 1 }}>
            {children}
          </div>
          <footer className="no-print" style={{ textAlign: 'center', padding: '2rem 0 0 0', fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div>© 2026 ChequeFlow</div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Crafted by Vineet Bhati</div>
          </footer>
        </main>
      </div>

      {/* Sequential in-app popup notifications */}
      <ReminderAlert />
    </div>
  );
};

export default Layout;
