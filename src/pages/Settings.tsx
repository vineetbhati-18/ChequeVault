import React from 'react';
import { useCheques } from '../context/ChequeContext';
import { useTheme } from '../context/ThemeContext';
import Card from '../components/UI/Card';
import Button from '../components/UI/Button';
import { Trash2, Moon, Sun } from 'lucide-react';

export const Settings: React.FC = () => {
  const { clearAllData } = useCheques();
  const { theme, toggleTheme } = useTheme();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Preferences Card */}
      <Card title="Portal Preferences" subtitle="Customise your visual environment settings">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0' }}>
          <div>
            <strong style={{ color: 'var(--text-primary)', display: 'block', fontSize: '0.95rem' }}>Theme Mode</strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Toggle between Light and Dark banking dashboards
            </span>
          </div>
          
          <Button 
            variant="outline" 
            onClick={toggleTheme}
            style={{ gap: '0.5rem', minWidth: '130px' }}
          >
            {theme === 'light' ? (
              <>
                <Moon size={16} /> Dark Mode
              </>
            ) : (
              <>
                <Sun size={16} style={{ color: 'var(--warning-primary)' }} /> Light Mode
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* Database Admin Card */}
      <Card title="System Database Administration" subtitle="Manage local database storage states">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Wipe Storage */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ marginRight: '1rem' }}>
              <strong style={{ color: 'var(--text-primary)', display: 'block', fontSize: '0.95rem' }}>Wipe All Cheques</strong>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Permanently deletes all registered cheque records from Local Storage.
              </span>
            </div>
            <Button 
              variant="danger" 
              onClick={clearAllData} 
              style={{ gap: '0.5rem', minWidth: '130px' }}
            >
              <Trash2 size={16} /> Wipe Data
            </Button>
          </div>

        </div>
      </Card>

    </div>
  );
};

export default Settings;
