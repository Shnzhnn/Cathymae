import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence,motion,useReducedMotion,useScroll,useTransform} from 'framer-motion';
import {ArrowRight} from 'lucide-react';
import {heroFoods} from '../../data/heroFoods';
import {rise,titleLine} from '../../animations/heroAnimations';
import {useFoodCarousel} from '../../hooks/useFoodCarousel';
import {useMouseParallax} from '../../hooks/useMouseParallax';
import {HeroSlideIndicators} from './HeroSlideIndicators';
import {HeroFoodVisual} from './HeroFoodVisual';
import {HeroBackground} from './HeroBackground';
import {HeroScrollIndicator} from './HeroScrollIndicator';
import './hero.css';

const openingHeadline=['Delicious Food,','Delivered Fresh.'];
const openingDescription='From juicy burgers to comforting rice meals, enjoy your favorites delivered fresh across Jasaan.';

export function HeroSection() {
  const frame=useRef(null);
  const reduced=useReducedMotion();
  const [interacting,setInteracting]=useState(false);
  const [focused,setFocused]=useState(false);
  const [manualPause,setManualPause]=useState(null);
  const [hidden,setHidden]=useState(()=>typeof document!=='undefined'&&document.hidden);
  const stopped=manualPause??Boolean(reduced);
  const {index,revision,progress,select}=useFoodCarousel(heroFoods.length,stopped||interacting||focused||hidden);
  const food=heroFoods[index];
  const headline=revision===0?openingHeadline:food.headline;
  const description=revision===0?openingDescription:food.description;
  const copyKey=revision===0?'opening':food.name;
  const parallax=useMouseParallax(reduced);
  const {scrollYProgress}=useScroll({target:frame,offset:['start start','end start']});
  const scrollY=useTransform(scrollYProgress,[0,1],[0,reduced?0:-72]);
  const backgroundY=useTransform(scrollYProgress,[0,1],[0,reduced?0:65]);
  const opacity=useTransform(scrollYProgress,[.18,.85],[1,reduced?1:0]);

  useEffect(()=>{
    const update=()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);

  useEffect(()=>{
    const next=heroFoods[(index+1)%heroFoods.length];
    new Image().src=next.image;
    new Image().src=next.background;
  },[index]);

  return <section ref={frame} className="cinema-hero" aria-label="Featured food"
    onFocus={()=>setFocused(true)}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false);}}>
    <HeroBackground food={food} scrollOffset={backgroundY} reduced={reduced}/>
    <div className="wrap cinema-hero-grid">
      <motion.div className="cinema-hero-copy" style={{opacity}}>
        <motion.span className="hero-label" {...rise(.09,reduced,7)}><span/> Fresh Food, Fast Delivery</motion.span>
        <div className="hero-copy-window">
          <AnimatePresence mode="popLayout">
            <motion.div className="hero-slide-copy" key={copyKey} exit={{pointerEvents:'none'}}>
              <h1 aria-label={headline.join(' ')}>{headline.map((line,i)=><span className="hero-title-mask" key={line}>
                <motion.span className={i===1?'hero-accent':''} {...titleLine(i,reduced)}>{line}</motion.span>
              </span>)}</h1>
              <motion.p {...rise(.35,reduced)} exit={reduced?undefined:{opacity:0,y:-12,transition:{duration:.22}}}>{description}</motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="actions cinema-hero-actions" key={copyKey}
          onPointerEnter={event=>{if(event.pointerType==='mouse')setInteracting(true);}}
          onPointerLeave={()=>setInteracting(false)}>
          <motion.div {...rise(.44,reduced)}><Link className="btn primary" to="/menu">Order Now <ArrowRight size={18}/></Link></motion.div>
          <motion.div {...rise(.53,reduced)}><Link className="btn secondary" to="/menu">Explore Menu</Link></motion.div>
        </div>
        <motion.div {...rise(.62,reduced,9)}
          onPointerEnter={event=>{if(event.pointerType==='mouse')setInteracting(true);}}
          onPointerLeave={()=>setInteracting(false)}>
          <HeroSlideIndicators foods={heroFoods} index={index} select={select} progress={progress} stopped={stopped} onToggle={()=>setManualPause(!stopped)}/>
        </motion.div>
      </motion.div>
      <HeroFoodVisual food={food} reduced={reduced} parallax={parallax} scrollY={scrollY}
        onInteract={setInteracting}/>
    </div>
    <HeroScrollIndicator/>
    <span className="sr-only" aria-live={focused||stopped?'polite':'off'}>{food.name} featured</span>
  </section>;
}
