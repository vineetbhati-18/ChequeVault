import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

interface DatePickerProps {
  label: string;
  value: string; // YYYY-MM-DD
  onChange: (val: string) => void;
  required?: boolean;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  required = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Parse initial date value or default to current date
  const selectedDate = useMemo(() => {
    if (!value) return new Date();
    const d = new Date(value);
    return isNaN(d.getTime()) ? new Date() : d;
  }, [value]);

  // Keep track of the active calendar sheet month/year
  const [viewDate, setViewDate] = useState(() => new Date(selectedDate));
  const pickerRef = useRef<HTMLDivElement>(null);

  // Sync sheet view month when value updates
  useEffect(() => {
    if (value) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        setViewDate(d);
      }
    }
  }, [value]);

  // Close calendar popover on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = currentYear - 5; y <= currentYear + 10; y++) {
      years.push(y);
    }
    return years;
  }, []);

  // Generate 42 days grid list representing the month calendar view
  const daysGrid = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    const startDayOfWeek = firstDay.getDay(); // 0: Sun, 1: Mon...

    const days = [];

    // Previous month padding
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false
      });
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    // Next month padding to fill up the 6-row grid (42 days)
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }

    return days;
  }, [viewDate]);

  const handlePrevMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const m = parseInt(e.target.value);
    setViewDate(prev => new Date(prev.getFullYear(), m, 1));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const y = parseInt(e.target.value);
    setViewDate(prev => new Date(y, prev.getMonth(), 1));
  };

  const handleDayClick = (date: Date) => {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    onChange(`${yyyy}-${mm}-${dd}`);
    setIsOpen(false);
  };

  const isSelected = (date: Date) => {
    if (!value) return false;
    const d = new Date(value);
    return (
      date.getDate() === d.getDate() &&
      date.getMonth() === d.getMonth() &&
      date.getFullYear() === d.getFullYear()
    );
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const formatDateLabel = (dateStr: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="form-group" style={{ position: 'relative' }} ref={pickerRef}>
      <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
        {label} {required && <span style={{ color: 'var(--danger-primary)' }}>*</span>}
      </label>
      
      <div 
        style={{ 
          position: 'relative', 
          display: 'flex', 
          alignItems: 'center',
          cursor: 'pointer'
        }}
        onClick={() => setIsOpen(prev => !prev)}
      >
        <input
          type="text"
          readOnly
          value={formatDateLabel(value)}
          placeholder="Select Date"
          className="form-input"
          style={{ 
            width: '100%',
            cursor: 'pointer',
            paddingRight: '2.5rem'
          }}
          required={required}
        />
        <div 
          style={{ 
            position: 'absolute', 
            right: '12px', 
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <CalendarIcon size={16} />
        </div>
      </div>

      {isOpen && (
        <div 
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            zIndex: 100,
            marginTop: '6px',
            backgroundColor: 'var(--bg-secondary)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            width: '290px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            animation: 'fadeInScale 0.15s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes fadeInScale {
              from { opacity: 0; transform: scale(0.96); }
              to { opacity: 1; transform: scale(1); }
            }
          `}} />

          {/* Calendar Header Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
              {/* Month Dropdown */}
              <select
                value={viewDate.getMonth()}
                onChange={handleMonthChange}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontWeight: 650,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  padding: '2px',
                  outline: 'none'
                }}
              >
                {monthNames.map((name, i) => (
                  <option key={name} value={i} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>{name}</option>
                ))}
              </select>

              {/* Year Dropdown */}
              <select
                value={viewDate.getFullYear()}
                onChange={handleYearChange}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  fontWeight: 650,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  padding: '2px',
                  outline: 'none'
                }}
              >
                {yearOptions.map(y => (
                  <option key={y} value={y} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>{y}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.25rem' }}>
              <button
                type="button"
                onClick={handlePrevMonth}
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color var(--transition-fast)'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                style={{
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color var(--transition-fast)'
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--surface-hover)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: '0.7rem', fontWeight: 650, color: 'var(--text-muted)' }}>
            <span>Su</span>
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
          </div>

          {/* Days Grid Sheet */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {daysGrid.map((d, index) => {
              const selected = isSelected(d.date);
              const current = isToday(d.date);
              
              let fontColor = 'var(--text-primary)';
              if (!d.isCurrentMonth) {
                fontColor = 'var(--text-muted)';
              }

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleDayClick(d.date)}
                  style={{
                    border: 'none',
                    borderRadius: '50%',
                    aspectRatio: '1',
                    fontSize: '0.75rem',
                    fontWeight: selected || current ? 700 : 500,
                    cursor: 'pointer',
                    color: selected ? '#ffffff' : fontColor,
                    backgroundColor: selected 
                      ? 'var(--emerald-primary)' 
                      : current 
                        ? 'rgba(16, 185, 129, 0.15)' 
                        : 'transparent',
                    borderStyle: current && !selected ? 'solid' : 'none',
                    borderWidth: '1px',
                    borderColor: 'var(--emerald-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all var(--transition-fast)'
                  }}
                  onMouseEnter={e => {
                    if (!selected) {
                      e.currentTarget.style.backgroundColor = 'var(--surface-hover)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!selected) {
                      e.currentTarget.style.backgroundColor = current ? 'rgba(16, 185, 129, 0.15)' : 'transparent';
                    }
                  }}
                >
                  {d.date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
