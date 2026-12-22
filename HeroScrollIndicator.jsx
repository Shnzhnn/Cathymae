import {ArrowDown} from 'lucide-react';

export function HeroScrollIndicator() {
  return <div className="hero-scroll-notch">
    <a href="#food-categories" className="hero-scroll-button" aria-label="Scroll to food categories">
      <ArrowDown size={20}/>
    </a>
  </div>;
}
