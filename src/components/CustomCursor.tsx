import { useEffect, useState } from 'react';
import { motion, useSpring } from 'framer-motion';

export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const dotX = useSpring(-100, { stiffness: 700, damping: 42 });
  const dotY = useSpring(-100, { stiffness: 700, damping: 42 });
  const ringX = useSpring(-100, { stiffness: 220, damping: 28 });
  const ringY = useSpring(-100, { stiffness: 220, damping: 28 });

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      dotX.set(e.clientX);
      dotY.set(e.clientY);
      ringX.set(e.clientX);
      ringY.set(e.clientY);

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], input, textarea, select')
      );
      setHovering(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [dotX, dotY, ringX, ringY]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] hidden lg:block" aria-hidden="true">
      <motion.div
        style={{ x: dotX, y: dotY, translateX: '-50%', translateY: '-50%' }}
        animate={{ opacity: visible ? 1 : 0, scale: hovering ? 0.5 : 1 }}
        transition={{ duration: 0.18 }}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-[#ff2e55] shadow-[0_0_16px_#ff2e55]"
      />
      <motion.div
        style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
        animate={{
          opacity: visible ? (hovering ? 0.9 : 0.45) : 0,
          scale: hovering ? 1.65 : 1,
        }}
        transition={{ duration: 0.22 }}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-[#e11d48]/70 bg-[#e11d48]/5"
      />
    </div>
  );
}
