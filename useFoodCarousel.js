import {useCallback,useEffect,useState} from 'react';
import {animate,useMotionValue} from 'framer-motion';

const duration = 6;

export function useFoodCarousel(count, paused) {
  const [selection,setSelection] = useState({ index:0, revision:0 });
  const progress = useMotionValue(0);

  useEffect(() => {
    if (paused || count < 2) return;
    const controls = animate(progress, 1, {
      duration: duration * (1 - progress.get()),
      ease: 'linear',
      onComplete: () => {
        progress.set(0);
        setSelection(current => ({
          index:(current.index + 1) % count,
          revision:current.revision + 1,
        }));
      },
    });
    return () => controls.stop();
  },[count,paused,progress,selection.revision]);

  const select = useCallback(index => {
    progress.set(0);
    setSelection(current => ({index,revision:current.revision + 1}));
  },[progress]);

  return {...selection,progress,select};
}
