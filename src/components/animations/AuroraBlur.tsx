import React from 'react';
import { motion } from 'framer-motion';

interface AuroraBlurProps {
  color1?: string;
  color2?: string;
  color3?: string;
  className?: string;
  speed?: number;
}

export const AuroraBlur: React.FC<AuroraBlurProps> = ({
  color1 = '#ff3366',
  color2 = '#00c4cc',
  color3 = '#8b5cf6',
  className = '',
  speed = 10,
}) => {
  return (
    <div className={`relative w-full h-full overflow-hidden bg-black ${className}`}>
      {/* Heavy blur overlay to create the aurora effect */}
      <div className="absolute inset-0 backdrop-blur-[100px] z-10 mix-blend-screen" />
      
      {/* Moving gradient blobs */}
      <motion.div
        animate={{
          x: ['-20%', '20%', '-20%'],
          y: ['-20%', '20%', '-20%'],
          rotate: [0, 90, 0],
        }}
        transition={{
          duration: speed * 1.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-[10%] left-[20%] w-[50vw] h-[50vw] rounded-full mix-blend-screen opacity-60"
        style={{ background: `radial-gradient(circle, ${color1} 0%, transparent 70%)` }}
      />

      <motion.div
        animate={{
          x: ['20%', '-20%', '20%'],
          y: ['20%', '-20%', '20%'],
          rotate: [0, -90, 0],
        }}
        transition={{
          duration: speed * 1.2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute top-[30%] right-[10%] w-[60vw] h-[60vw] rounded-full mix-blend-screen opacity-60"
        style={{ background: `radial-gradient(circle, ${color2} 0%, transparent 70%)` }}
      />

      <motion.div
        animate={{
          x: ['0%', '30%', '0%'],
          y: ['30%', '0%', '30%'],
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: speed * 1.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-[-10%] left-[30%] w-[70vw] h-[70vw] rounded-full mix-blend-screen opacity-50"
        style={{ background: `radial-gradient(circle, ${color3} 0%, transparent 70%)` }}
      />
    </div>
  );
};

export default AuroraBlur;
