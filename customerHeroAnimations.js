import {heroEase} from './heroAnimations';

export function customerFoodMotion(reduced) {
  return {
    initial:reduced?false:{opacity:0,y:86,scale:.85,rotate:-5},
    animate:{opacity:1,y:0,scale:1,rotate:0},
    exit:reduced?{opacity:0}:{opacity:0,y:-64,scale:.96,rotate:4,transition:{duration:.42,ease:'easeIn'}},
    transition:{duration:reduced?0:.84,delay:reduced?0:.1,ease:heroEase},
  };
}

export function customerCardReveal(reduced,index) {
  return reduced?{}:{
    initial:{opacity:0,y:16},
    whileInView:{opacity:1,y:0},
    viewport:{once:true,amount:.2},
    transition:{duration:.45,delay:Math.min(index,6)*.055,ease:heroEase},
  };
}
