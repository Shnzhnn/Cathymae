import {useState} from 'react';
import {Heart, Plus, Minus, Star, LayoutGrid, Sandwich, Pizza, Soup, Drumstick, CookingPot, CupSoda, IceCreamCone, ShoppingBag} from 'lucide-react';
import {Link} from 'react-router-dom';
import {motion,useReducedMotion} from 'framer-motion';
import {customerCardReveal} from '../../animations/customerHeroAnimations';
import {useStore} from '../../context/Store';
import {money} from '../../utils/format';
import {Empty,Field,Modal,Photo} from '../common/UI';

const icons={Burgers:Sandwich,Pizza,'Rice Meals':Soup,Chicken:Drumstick,Pasta:CookingPot,Drinks:CupSoda,Desserts:IceCreamCone};
const MotionLink=motion.create(Link);
export function CategoryRow({active,onSelect,revealOnScroll=false}) {
  const {data}=useStore();
  const reduced=useReducedMotion();
  return <div className="category-row">{[{id:'all',name:'All Foods'},...data.categories].map((cat,index)=>{
    const Icon=icons[cat.name]||LayoutGrid;
    const content=<><span className="category-icon"><Icon size={24}/></span>{cat.name}</>;
    const className='category '+(active===cat.name?'selected':'');
    const CategoryLink=revealOnScroll?MotionLink:Link;
    const reveal=revealOnScroll?customerCardReveal(reduced,index):{};
    return onSelect?<button key={cat.id} className={className} aria-pressed={active===cat.name} onClick={()=>onSelect(cat.name)}>{content}</button>:<CategoryLink key={cat.id} className={className} to={'/menu'+(cat.id==='all'?'':'?category='+encodeURIComponent(cat.name))} {...reveal}>{content}</CategoryLink>;
  })}</div>;
}
export function Stepper({quantity,onChange,max=99,allowZero=false}) {
  return <div className="stepper"><button type="button" aria-label="Decrease quantity" disabled={quantity<=(allowZero?0:1)} onClick={()=>onChange(quantity-1)}><Minus size={15}/></button><b>{quantity}</b><button type="button" aria-label="Increase quantity" disabled={quantity>=max} onClick={()=>onChange(quantity+1)}><Plus size={15}/></button></div>;
}
export function FoodDetails({product,onClose}) {
  const {add}=useStore();
  const [amount,setAmount]=useState(1);
  const [note,setNote]=useState('');
  return <Modal title={product.name} onClose={onClose}><Photo src={product.image} alt={product.name} className="detail-photo"/><div className="line"><span className="pill">{product.category}</span><strong className="price">{money(product.price)}</strong></div>
    <p>{product.description} Each serving is prepared fresh and packed for delivery.</p>
    <div className="line"><b>Quantity</b><Stepper quantity={amount} onChange={setAmount}/></div>
    <Field label="Special instructions"><textarea value={note} maxLength={250} onChange={e=>setNote(e.target.value)} placeholder="For example, sauce on the side"/></Field>
    <button className="btn primary full" disabled={!product.available} onClick={()=>{if(add(product.id,amount,note))onClose();}}><ShoppingBag size={18}/>{product.available?'Add to Cart · '+money(product.price*amount):'Sold out'}</button>
  </Modal>;
}
export function FoodGrid({items,empty='No dishes found',revealOnScroll=false}) {
  const {favoriteIds,favorite,add}=useStore();
  const [selected,setSelected]=useState(null);
  const reduced=useReducedMotion();
  if(!items.length) return <Empty title={empty} copy="Try another filter or browse the full menu."><Link className="btn secondary" to="/menu">Browse menu</Link></Empty>;
  return <><div className="food-grid">{items.map((food,index)=><motion.article className="food-card" key={food.id}
    {...(revealOnScroll?customerCardReveal(reduced,index):{initial:{opacity:0,y:9},animate:{opacity:1,y:0},transition:{delay:Math.min(index,5)*.035}})}>
    <div className="food-media"><button className="image-button" aria-label={'View '+food.name} onClick={()=>setSelected(food)}><Photo src={food.image} alt={food.name}/></button>
      {food.best&&<span className="best-label">Best Seller</span>}
      <button className={'favorite '+(favoriteIds.includes(food.id)?'liked':'')} aria-label={favoriteIds.includes(food.id)?'Remove '+food.name+' from favorites':'Save '+food.name+' to favorites'} aria-pressed={favoriteIds.includes(food.id)} onClick={()=>favorite(food.id)}><Heart size={18}/></button>
    </div>
    <div className="food-content"><div className="line"><span className={'availability '+(food.available?'':'sold')}>{food.available?'Available':'Sold out'}</span><span className="rating"><Star size={14}/>{food.rating.toFixed(1)}</span></div>
    <h3><button className="text-button" onClick={()=>setSelected(food)}>{food.name}</button></h3><p>{food.description}</p>
    <div className="line food-bottom"><strong className="price">{money(food.price)}</strong><motion.button whileTap={{scale:.91}} className="btn small tint" disabled={!food.available} onClick={()=>add(food.id)}><Plus size={16}/> Add to Cart</motion.button></div></div>
  </motion.article>)}</div>{selected&&<FoodDetails product={selected} onClose={()=>setSelected(null)}/>}</>;
}
