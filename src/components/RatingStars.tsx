import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number; // 0 to 5 (e.g., 4.9)
  reviewCount?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showCount?: boolean;
  showScore?: boolean;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
  className?: string;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  reviewCount,
  size = 'sm',
  showCount = true,
  showScore = false,
  interactive = false,
  onRatingChange,
  className = '',
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const textSizes = {
    xs: 'text-[10px]',
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const currentVal = hoverRating !== null ? hoverRating : rating;

  return (
    <div className={`inline-flex items-center gap-1.5 font-clean ${className}`}>
      {/* 5-Star Row */}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const filled = currentVal >= starIndex;
          const half = !filled && currentVal >= starIndex - 0.5;

          return (
            <button
              key={starIndex}
              type={interactive ? 'button' : undefined}
              disabled={!interactive}
              onClick={() => interactive && onRatingChange && onRatingChange(starIndex)}
              onMouseEnter={() => interactive && setHoverRating(starIndex)}
              onMouseLeave={() => interactive && setHoverRating(null)}
              className={`${
                interactive
                  ? 'cursor-pointer hover:scale-110 transition-transform p-0.5'
                  : 'cursor-default pointer-events-none'
              } text-[#B8935C] focus:outline-none`}
              aria-label={interactive ? `Rate ${starIndex} out of 5 stars` : undefined}
            >
              <Star
                className={`${starSizes[size]} transition-colors ${
                  filled
                    ? 'fill-[#B8935C] text-[#B8935C]'
                    : half
                    ? 'fill-[#B8935C]/50 text-[#B8935C]'
                    : 'fill-transparent text-[#131416]/25'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Numerical score e.g. 4.9 */}
      {showScore && (
        <span className={`font-semibold text-[#131416] tabular-nums ${textSizes[size]}`}>
          {rating.toFixed(1)}
        </span>
      )}

      {/* Review Count e.g. (18) or (18 reviews) */}
      {showCount && typeof reviewCount === 'number' && (
        <span className={`text-[#131416]/55 tabular-nums ${textSizes[size]}`}>
          ({reviewCount})
        </span>
      )}
    </div>
  );
};
