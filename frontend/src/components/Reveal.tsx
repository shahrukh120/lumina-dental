import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { isNativeApp } from '../utils/backButton';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  amount?: number;
}

const Reveal: React.FC<RevealProps> = ({
  children,
  delay = 0,
  y = 32,
  className,
  amount = 0.15,
}) => {
  const reduce = useReducedMotion();

  // No scroll-reveal animation for reduced-motion users or inside the Android
  // app: in WebView, sections fading in after a jump (e.g. from the menu)
  // could leave stale, unpainted areas, and it's costly on budget phones.
  if (reduce || isNativeApp) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};

export default Reveal;
