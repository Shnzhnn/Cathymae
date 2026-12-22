import {motion} from 'framer-motion';
import {Pause,Play} from 'lucide-react';

export function HeroSlideIndicators({foods,index,select,progress,stopped,onToggle}) {
  return <div className="hero-slide-controls" role="group" aria-label="Featured food controls">
    {foods.map((food,i)=>(
      <button key={food.name} type="button" className="hero-slide-dot"
        aria-label={food.name} aria-pressed={i===index} onClick={()=>select(i)}>
        <span className="hero-slide-track" aria-hidden="true">
          {i===index&&<motion.span style={{scaleX:progress}}/>}
        </span>
      </button>
    ))}
    <button type="button" className="hero-pause" aria-label={stopped?'Play featured food rotation':'Pause featured food rotation'} onClick={onToggle}>
      {stopped?<Play size={16}/>:<Pause size={16}/>}
    </button>
  </div>;
}
