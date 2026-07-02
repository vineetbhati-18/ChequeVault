import React from 'react';
import './UI.css';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', light = false }) => {
  return (
    <div className="spinner-container">
      <div className={`spinner spinner-${size} ${light ? 'spinner-light' : ''}`} />
    </div>
  );
};
export default Spinner;
