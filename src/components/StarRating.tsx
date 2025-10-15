import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  rating: number;
  setRating: (rating: number) => void;
  size?: number;
}

const StarRating = ({ rating, setRating, size = 24 }: StarRatingProps) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, index) => {
        const ratingValue = index + 1;
        return (
          <button
            type="button"
            key={ratingValue}
            className={cn(
              'cursor-pointer transition-colors',
              ratingValue <= (hover || rating) ? 'text-yellow-400' : 'text-gray-300'
            )}
            onClick={() => setRating(ratingValue)}
            onMouseEnter={() => setHover(ratingValue)}
            onMouseLeave={() => setHover(0)}
          >
            <Star fill="currentColor" style={{ height: size, width: size }} />
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;