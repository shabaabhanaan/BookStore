import React from 'react';

const StarRating = ({ 
  rating = 0, 
  maxStars = 5, 
  size = 'medium', 
  interactive = false, 
  onRatingChange = null,
  showText = false 
}) => {
  const sizes = {
    small: '1rem',
    medium: '1.2rem',
    large: '1.5rem'
  };

  const handleStarClick = (starValue) => {
    if (interactive && onRatingChange) {
      onRatingChange(starValue);
    }
  };

  const renderStars = () => {
    const stars = [];
    
    for (let i = 1; i <= maxStars; i++) {
      const isFilled = i <= rating;
      const isHalfFilled = rating > i - 1 && rating < i;
      
      stars.push(
        <span
          key={i}
          className={`star ${interactive ? 'interactive' : ''}`}
          style={{
            fontSize: sizes[size],
            color: isFilled ? '#ffc107' : isHalfFilled ? '#ffc107' : '#e4e5e9',
            cursor: interactive ? 'pointer' : 'default',
            marginRight: '2px',
            transition: interactive ? 'color 0.2s' : 'none'
          }}
          onClick={() => handleStarClick(i)}
          onMouseEnter={interactive ? (e) => {
            e.target.style.color = '#ffc107';
          } : undefined}
          onMouseLeave={interactive ? (e) => {
            e.target.style.color = i <= rating ? '#ffc107' : '#e4e5e9';
          } : undefined}
          title={interactive ? `Rate ${i} star${i !== 1 ? 's' : ''}` : `${rating} out of ${maxStars} stars`}
        >
          {isHalfFilled ? '★' : '★'}
        </span>
      );
    }
    
    return stars;
  };

  return (
    <div className="star-rating d-inline-flex align-items-center">
      <div className="stars">
        {renderStars()}
      </div>
      {showText && (
        <span className="ms-2 text-muted">
          {rating > 0 ? `${rating.toFixed(1)} / ${maxStars}` : 'No rating'}
        </span>
      )}
      
      <style jsx>{`
        .star.interactive:hover {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
};

export default StarRating;
