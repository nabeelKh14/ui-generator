import React from 'react';
import { motion, type Variants, type Easing } from 'framer-motion';

interface StaggeredTextProps {
  text: string;
  className?: string;
  staggerDelay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
  duration?: number;
  highlightWords?: string[];
  highlightColor?: string;
}

export const StaggeredText: React.FC<StaggeredTextProps> = ({
  text,
  className = '',
  staggerDelay = 0.05,
  direction = 'up',
  duration = 0.5,
  highlightWords = [],
  highlightColor = '#ff3366',
}) => {
  const words = text.split(' ');

  const getInitialPosition = () => {
    switch (direction) {
      case 'up': return { y: 20, opacity: 0 };
      case 'down': return { y: -20, opacity: 0 };
      case 'left': return { x: 20, opacity: 0 };
      case 'right': return { x: -20, opacity: 0 };
      default: return { y: 20, opacity: 0 };
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: staggerDelay,
      },
    },
  };

  const childVariants: Variants = {
    hidden: getInitialPosition(),
    visible: {
      y: 0,
      x: 0,
      opacity: 1,
      transition: {
        duration,
        ease: [0.2, 0.65, 0.3, 0.9] as Easing,
      },
    },
  };

  return (
    <motion.div
      className={`flex flex-wrap ${className}`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {words.map((word, index) => {
        const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
        const isHighlighted = highlightWords.map(w => w.toLowerCase()).includes(cleanWord);
        
        return (
          <motion.span
            key={index}
            variants={childVariants}
            className="inline-block mr-2 lg:mr-3"
            style={{ color: isHighlighted ? highlightColor : 'inherit' }}
          >
            {word}
          </motion.span>
        );
      })}
    </motion.div>
  );
};

export default StaggeredText;
