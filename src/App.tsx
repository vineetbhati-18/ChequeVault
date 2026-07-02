import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { ChequeProvider } from './context/ChequeContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Layout from './components/Layout/Layout';
import ToastContainer from './components/UI/ToastContainer';
import Modal from './components/UI/Modal';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AddCheque from './pages/AddCheque';
import AllCheques from './pages/AllCheques';
import PartyRecords from './pages/PartyRecords';
import RemindersPage from './pages/RemindersPage';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

import './styles/global.css';

// Component to handle global keyboard shortcuts and the shortcut modal
const KeyboardShortcutsManager: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore key events if the user is typing in an input, textarea or select
      const activeElement = document.activeElement;
      if (activeElement) {
        const tagName = activeElement.tagName.toLowerCase();
        if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
          return;
        }
      }

      const key = e.key.toLowerCase();
      
      switch (key) {
        case 'd':
          e.preventDefault();
          navigate('/dashboard');
          showToast('Navigated to Dashboard', 'info');
          break;
        case 'n':
          e.preventDefault();
          navigate('/add-cheque');
          showToast('Navigated to Add Cheque Form', 'info');
          break;
        case 'a':
          e.preventDefault();
          navigate('/cheques');
          showToast('Navigated to Cheque Registry', 'info');
          break;
        case 'p':
          e.preventDefault();
          navigate('/party-records');
          showToast('Navigated to Party Audit Records', 'info');
          break;
        case 'r':
          e.preventDefault();
          navigate('/reports');
          showToast('Navigated to Analytics Reports', 'info');
          break;
        case 's':
          e.preventDefault();
          const searchInput = document.getElementById('global-search-input');
          if (searchInput) {
            searchInput.focus();
          }
          break;
        case 'k':
          e.preventDefault();
          setModalOpen(prev => !prev);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, showToast]);

  return (
    <Modal 
      isOpen={modalOpen} 
      onClose={() => setModalOpen(false)} 
      title="SaaS Keyboard Shortcuts Guide"
      size="sm"
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Go to Dashboard</span>
          <span className="shortcut-badge">D</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Register New Cheque</span>
          <span className="shortcut-badge">N</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Open Cheques Registry</span>
          <span className="shortcut-badge">A</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Look up Party Records</span>
          <span className="shortcut-badge">P</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>View Reports & Charts</span>
          <span className="shortcut-badge">R</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Focus Global Navbar Search</span>
          <span className="shortcut-badge">S</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Toggle Keyboard Guide Overlay</span>
          <span className="shortcut-badge">K</span>
        </div>
      </div>
    </Modal>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ChequeProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Auth Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Protected Workspace Layout Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/add-cheque"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <AddCheque />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/cheques"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <AllCheques />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/party-records"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <PartyRecords />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reminders"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <RemindersPage />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Reports />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Profile />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* Root redirects */}
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
              
              {/* Global helpers */}
              <KeyboardShortcutsManager />
              <ToastContainer />
            </BrowserRouter>
          </ChequeProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
