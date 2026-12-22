import {AnimatePresence,motion,useTransform} from 'framer-motion';
import {heroEase,rise} from '../../animations/heroAnimations';

function Ingredient({type,index,x,y}) {
  const offsetX=useTransform(x,value=>value*(7+index*7));
  const offsetY=useTransform(y,value=>value*(9+index*5));
  return <motion.span className={'hero-ingredient-position ingredient-position-'+index} style={{x:offsetX,y:offsetY}}>
    <span className={'hero-ingredient ingredient-'+type}/>
  </motion.span>;
}

export function HeroFoodVisual({food,reduced,parallax,scrollY,onInteract}) {
  const x=useTransform(parallax.x,value=>value*18);
  const y=useTransform(parallax.y,value=>value*12);
  const rotateX=useTransform(parallax.y,value=>value*-5);
  const rotateY=useTransform(parallax.x,value=>value*7);

  return <motion.div className="hero-food-stage" style={{y:scrollY}}
    onPointerEnter={event=>{if(event.pointerType==='mouse')onInteract(true);}}
    onPointerMove={parallax.move} onPointerLeave={()=>{parallax.reset();onInteract(false);}}>
    <motion.div aria-hidden="true" className="hero-food-light" {...rise(.53,reduced,0)}/>
    <motion.span aria-hidden="true" className="hero-shadow-slot" {...rise(.29,reduced,7)}><span className="hero-food-shadow"/></motion.span>
    <motion.div className="hero-food-tilt" style={{x,y,rotateX,rotateY,transformPerspective:850}}>
      <AnimatePresence>
        <motion.div className="hero-food-layer" key={food.name}
          initial={reduced?false:{opacity:0,y:115,scale:.83,rotate:-6}}
          animate={{opacity:1,y:0,scale:1,rotate:0}}
          exit={reduced?{opacity:0}:{opacity:0,y:-67,scale:.94,rotate:4,transition:{duration:.42,ease:'easeIn'}}}
          transition={{duration:reduced?0:.82,delay:reduced?0:.14,ease:heroEase}}>
          <img className="hero-food-cutout" src={food.image} alt={food.name} draggable={false} fetchPriority={food.category==='Burgers'?'high':'auto'}/>
        </motion.div>
      </AnimatePresence>
    </motion.div>
    <AnimatePresence>
      <motion.div className="hero-ingredients" aria-hidden="true" key={food.name} {...rise(.52,reduced,6)}
        exit={{opacity:0,transition:{duration:reduced?0:.25}}}>
        {food.ingredients.map((type,index)=><Ingredient key={type} type={type} index={index} x={parallax.x} y={parallax.y}/>)}
      </motion.div>
    </AnimatePresence>
  </motion.div>;
}
