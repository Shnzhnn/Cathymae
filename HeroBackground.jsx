import {AnimatePresence,motion} from 'framer-motion';
import {heroEase} from '../../animations/heroAnimations';

export function HeroBackground({food,scrollOffset,reduced}) {
  return <div className="hero-background" aria-hidden="true">
    <motion.div className="hero-background-pan" style={{y:scrollOffset}}>
      <AnimatePresence>
        <motion.div className="hero-background-layer" key={food.name}
          initial={reduced?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
          transition={{duration:reduced?0:.85,ease:heroEase}}>
          <img src={food.background} alt="" fetchPriority={food.category==='Burgers'?'high':'auto'}/>
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <div className="hero-background-shade"/>
  </div>;
}
