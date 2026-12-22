import {useEffect,useMemo,useRef,useState} from 'react';
import {motion,useInView,useReducedMotion,useScroll,useTransform} from 'framer-motion';
import {useFoodCarousel} from '../../../hooks/useFoodCarousel';
import {useMouseParallax} from '../../../hooks/useMouseParallax';
import {getCustomerHeroFoods} from '../../../data/customerHeroFoods';
import {HeroContent} from './HeroContent';
import {HeroBackground,HeroFoodVisual} from './HeroFoodVisual';
import './customer-hero.css';

export function CustomerHero({products,name,address}) {
  const frame=useRef(null);
  const reduced=useReducedMotion();
  const visible=useInView(frame,{amount:.25});
  const [hidden,setHidden]=useState(()=>document.hidden);
  const stopped=Boolean(reduced);
  const foods=useMemo(()=>getCustomerHeroFoods(products),[products]);
  const {index}=useFoodCarousel(foods.length,stopped||hidden||!visible);
  const selected=foods.length?index%foods.length:0;
  const food=foods[selected];
  const parallax=useMouseParallax(reduced);
  const {scrollYProgress}=useScroll({target:frame,offset:['start start','end start']});
  const copyY=useTransform(scrollYProgress,[.1,1],[0,reduced?0:-36]);
  const foodY=useTransform(scrollYProgress,[.1,1],[0,reduced?0:-96]);
  const backgroundY=useTransform(scrollYProgress,[0,1],[0,reduced?0:56]);
  const opacity=useTransform(scrollYProgress,[.27,.92],[1,reduced?1:0]);

  useEffect(()=>{
    const update=()=>setHidden(document.hidden);
    document.addEventListener('visibilitychange',update);
    return ()=>document.removeEventListener('visibilitychange',update);
  },[]);
  useEffect(()=>{
    if (!visible||stopped||foods.length<2) return;
    const nextImage=new Image();
    nextImage.fetchPriority='low';
    nextImage.src=foods[(selected+1)%foods.length].image;
  },[foods,selected,stopped,visible]);

  return <section className="customer-welcome relative isolate" ref={frame} aria-label="Featured food"
    onPointerMove={parallax.move} onPointerLeave={parallax.reset}>
    <HeroBackground food={food} parallax={parallax} scrollY={backgroundY} reduced={reduced}/>
    <motion.div className={'customer-welcome-inner'+(food?' has-featured-food':'')} style={{opacity}}>
      <HeroContent food={food} name={name} address={address} reduced={reduced} scrollY={copyY}/>
      {food&&<HeroFoodVisual food={food} parallax={parallax} scrollY={foodY} reduced={reduced}
        announce={stopped}/>}
    </motion.div>
  </section>;
}
