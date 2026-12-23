import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

interface StarRowProps {
  stars: 0 | 1 | 2 | 3;
  size?: number;
  animate?: boolean;
}

export const StarRow: React.FC<StarRowProps> = ({ stars, size = 16, animate = false }) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3].map((idx) => {
      const filled = idx <= stars;
      return (
        <motion.span
          key={idx}
          initial={animate ? { scale: 0, rotate: -25 } : false}
          animate={animate ? { scale: 1, rotate: 0 } : undefined}
          transition={
            animate
              ? { delay: 0.14 * idx, type: 'spring', stiffness: 360, damping: 18 }
              : undefined
          }
          className="inline-flex"
        >
          <Star
            size={size}
            className={filled ? 'text-gold' : 'text-muted/35'}
            fill={filled ? 'currentColor' : 'none'}
            strokeWidth={filled ? 1.8 : 1.6}
          />
        </motion.span>
      );
    })}
  </div>
);
