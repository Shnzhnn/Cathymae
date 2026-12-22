import {useMotionValue,useSpring} from 'framer-motion';

const spring = { stiffness:135, damping:24, mass:.75 };

export function useMouseParallax(reduced) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX,spring);
  const y = useSpring(rawY,spring);
  function move(event) {
    if (reduced || event.pointerType !== 'mouse' || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(2 * (event.clientX - rect.left) / rect.width - 1);
    rawY.set(2 * (event.clientY - rect.top) / rect.height - 1);
  }
  function reset() {
    rawX.set(0);
    rawY.set(0);
  }
  return { x,y,move,reset };
}
