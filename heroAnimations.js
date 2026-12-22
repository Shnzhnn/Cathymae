export const heroEase = [0.22, 1, 0.36, 1];

export function rise(delay, reduced, distance = 16) {
  return {
    initial: reduced ? false : { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : .55, delay: reduced ? 0 : delay, ease: heroEase },
  };
}

export function titleLine(index, reduced) {
  return {
    ...rise(.12 + index * .105, reduced, '105%'),
    exit: reduced ? undefined : { opacity: 0, y: '-104%', transition: { duration: .3, ease: 'easeIn' } },
  };
}
