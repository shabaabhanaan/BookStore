import React from 'react';
import { Spinner } from 'react-bootstrap';

const LoadingSpinner = ({ 
  size = 'md', 
  variant = 'primary', 
  text = 'Loading...', 
  centered = true 
}) => {
  const spinnerSizes = {
    sm: { width: '1.5rem', height: '1.5rem' },
    md: { width: '2rem', height: '2rem' },
    lg: { width: '3rem', height: '3rem' }
  };

  const containerClass = centered 
    ? 'd-flex justify-content-center align-items-center' 
    : '';

  return (
    <div className={containerClass} style={centered ? { minHeight: '200px' } : {}}>
      <div className="text-center">
        <Spinner
          animation="border"
          variant={variant}
          style={spinnerSizes[size]}
          role="status"
          aria-hidden="true"
        />
        {text && (
          <div className="mt-2">
            <span className="text-muted">{text}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;
