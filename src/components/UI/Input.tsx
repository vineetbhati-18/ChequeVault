import React from 'react';
import '../../styles/auth.css';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, icon, className = '', ...props }, ref) => {
    return (
      <div className="form-group">
        {label && <label className="form-label">{label}</label>}
        <div className="form-input-container">
          {icon && <span className="form-input-icon">{icon}</span>}
          <input
            ref={ref}
            className={`form-input ${className}`}
            style={icon ? { paddingLeft: '3rem' } : { paddingLeft: '1rem' }}
            {...props}
          />
        </div>
        {error && (
          <span 
            className="input-error" 
            style={{ 
              fontSize: '0.8rem', 
              color: 'var(--danger-primary)', 
              marginTop: '0.25rem', 
              display: 'block',
              fontWeight: 500
            }}
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
export default Input;
