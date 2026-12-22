import {Link} from 'react-router-dom';
import {AnimatePresence,motion} from 'framer-motion';
import {ArrowRight,MapPin} from 'lucide-react';
import {rise,titleLine} from '../../../animations/heroAnimations';

const defaultHeadline=['Good food.','Right to your door.'];

export function HeroContent({food,name,address,reduced,scrollY}) {
  const headline=food?.headline??defaultHeadline;
  return <motion.div className="customer-welcome-copy" style={{y:scrollY}}>
    <motion.p className="customer-welcome-location" {...rise(.06,reduced,8)}>
      <MapPin size={16} aria-hidden="true"/> {address}
    </motion.p>
    <div className="customer-copy-stage">
      <AnimatePresence mode="sync">
        <motion.div className="customer-slide-copy" key={food?.category??'welcome'}
          exit={{opacity:0,transition:{duration:reduced?0:.32}}}>
          <h1 aria-label={headline.join(' ')}>{headline.map((line,index)=>
            <span key={line} className="customer-title-mask">
              <motion.span className={index===1?'customer-title-accent':''} {...titleLine(index,reduced)}>{line}</motion.span>
            </span>)}</h1>
          <motion.p className="customer-description" {...rise(.28,reduced)}
            exit={reduced?undefined:{opacity:0,y:-14,transition:{duration:.25}}}>{food?.description??'Find something delicious for your next meal.'}</motion.p>
        </motion.div>
      </AnimatePresence>
    </div>
    <motion.div className="customer-hero-action" {...rise(.42,reduced)}>
      <p className="customer-greeting">Hi {name}!</p>
      <Link className="customer-menu-cta" to="/menu">View menu <ArrowRight size={17} aria-hidden="true"/></Link>
    </motion.div>
  </motion.div>;
}
