import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface GlitchTextProps {
  text: string;
  className?: string;
  glitchDuration?: number;
  glitchDelay?: number;
  active?: boolean;
}

const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*!';

export const GlitchText: React.FC<GlitchTextProps> = ({
  text,
  className = '',
  glitchDuration = 800, // ms
  glitchDelay = 3000, // time between glitches
  active = true,
}) => {
  const [displayText, setDisplayText] = useState(text);
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    if (!active) {
      setDisplayText(text);
      return;
    }

    const startGlitch = () => {
      setIsGlitching(true);
      let iterations = 0;
      const maxIterations = 10;
      
      const interval = setInterval(() => {
        setDisplayText((prev) => 
          prev.split('').map((char, index) => {
            if (char === ' ') return ' ';
            // Probability to scramble
            if (Math.random() < 0.3) {
              return characters[Math.floor(Math.random() * characters.length)];
            }
            return text[index];
          }).join('')
        );

        iterations++;
        if (iterations >= maxIterations) {
          clearInterval(interval);
          setDisplayText(text);
          setIsGlitching(false);
        }
      }, glitchDuration / maxIterations);
    };

    const loop = setInterval(() => {
      startGlitch();
    }, glitchDelay);

    // Initial glitch
    setTimeout(startGlitch, 500);

    return () => clearInterval(loop);
  }, [text, glitchDuration, glitchDelay, active]);

  return (
    <motion.div
      className={`relative inline-block ${className}`}
      animate={{
        x: isGlitching ? [0, -2, 2, -1, 1, 0] : 0,
        opacity: isGlitching ? [1, 0.8, 1] : 1,
      }}
      transition={{ duration: 0.2 }}
    >
      {/* Red glitch layer */}
      {isGlitching && (
        <span className="absolute inset-0 text-red-500 translate-x-[2px] opacity-70 mix-blend-screen">
          {displayText}
        </span>
      )}
      {/* Cyan glitch layer */}
      {isGlitching && (
        <span className="absolute inset-0 text-cyan-500 -translate-x-[2px] opacity-70 mix-blend-screen">
          {displayText}
        </span>
      )}
      {/* Main text */}
      <span className="relative z-10">{displayText}</span>
    </motion.div>
  );
};

export default GlitchText;
