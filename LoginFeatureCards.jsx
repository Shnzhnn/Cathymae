import {Bike, CookingPot, ShieldCheck} from 'lucide-react';

const features=[[Bike,'Fast Delivery'],[CookingPot,'Freshly Prepared'],[ShieldCheck,'Quality Guaranteed']];
export function LoginFeatureCards() {
  return <ul className="login-features">{features.map(([Icon,title])=>
    <li key={title}><Icon aria-hidden="true" size={29}/><span>{title}</span></li>
  )}</ul>;
}
