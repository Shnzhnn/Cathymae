export function loginReveal(delay=0,distance=15) {
  return {initial:{opacity:0,y:distance},animate:{opacity:1,y:0},transition:{duration:.56,delay,ease:[.22,1,.36,1]}};
}
