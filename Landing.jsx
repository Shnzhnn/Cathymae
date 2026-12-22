import {useRef} from 'react';
import {Link} from 'react-router-dom';
import {ArrowRight, Bike, Clock, Mail, MapPin, Phone, ShoppingBag, Star, Utensils} from 'lucide-react';
import {motion,useInView,useReducedMotion} from 'framer-motion';
import {useStore} from '../../context/Store';
import {CategoryRow,FoodGrid} from '../../components/customer/Products';
import {Avatar,PageTitle,Photo,SectionTitle} from '../../components/common/UI';
import {photos} from '../../data/demo';

import {HeroSection} from '../../components/landing/HeroSection';

const steps=[[Utensils,'Choose Your Favorite Food','Browse the menu and pick something you\'re craving.'],[ShoppingBag,'Place Your Order','Add your delivery details and choose a payment method.'],[Bike,'Enjoy Your Meal','Track your order and get ready to eat.']];
const reviews=[['Andrea Lim','The cheeseburger was still hot when it arrived. The house sauce is my favorite.'],['Paolo Santos','Ordered teriyaki rice for lunch and got it right on time. I’d order it again.'],['Bea Villanueva','The checkout was easy, and the pizza was a hit with everyone at home.']];
const reveal={initial:{opacity:0,y:16},whileInView:{opacity:1,y:0},viewport:{once:true,margin:'0px 0px -35px 0px'},transition:{duration:.38}};
export function Promo() {
  return <section className="promo"><div><span className="eyebrow">FIRST ORDER OFFER</span><h2>Get 10% off with FOODIE10</h2><p>Use the code when you review your cart.</p><Link className="btn primary" to="/menu">Order Now <ArrowRight size={17}/></Link></div><Photo src={photos('1628840042765-356cda07504e')} className="promo-photo"/></section>;
}
export function Landing() {
  const {data}=useStore();
  const categorySection=useRef(null);
  const categoriesVisible=useInView(categorySection,{once:true,amount:.2});
  const reduced=useReducedMotion();
  return <><HeroSection/><div className="wrap storefront">
  <motion.section id="food-categories" tabIndex={-1} ref={categorySection} className="block categories-block landing-categories"
    data-revealed={categoriesVisible} {...(reduced?{}:reveal)}>
    <SectionTitle title="What are you craving?" copy="EXPLORE THE MENU"/><CategoryRow active="All Foods"/>
  </motion.section>
  <motion.section {...reveal} className="block"><SectionTitle title="Popular right now" copy="CUSTOMER FAVORITES" action={<Link className="text-link" to="/menu">View full menu <ArrowRight size={17}/></Link>}/><FoodGrid items={data.products.filter(p=>p.best).slice(0,4)}/></motion.section>
  <motion.section {...reveal} className="block"><SectionTitle title="How it works"/><div className="three-grid">{steps.map(([Icon,title,copy])=><article className="panel info-card" key={title}><span className="category-icon"><Icon size={24}/></span><h3>{title}</h3><p>{copy}</p></article>)}</div></motion.section>
  <motion.div {...reveal} className="block"><Promo/></motion.div>
  <motion.section {...reveal} className="block about-grid"><Photo src={photos('1546069901-ba9599a7e63c')} alt="Freshly prepared meal" className="about-photo"/><div><SectionTitle title="Good food, close to home" copy="ABOUT FOODIE EXPRESS"/><p>We serve comfort food for busy lunch breaks, quiet nights in, and meals with friends. Our kitchen prepares each order fresh, and local delivery keeps your favorites within reach.</p><Link className="text-link" to="/about">About Us <ArrowRight size={17}/></Link></div></motion.section>
  <motion.section {...reveal} className="block"><SectionTitle title="What customers say"/><div className="three-grid">{reviews.map(([name,review])=><article className="panel info-card" key={name}><div className="stars-row" aria-label="5 stars">{Array.from({length:5},(_,i)=><Star key={i} size={16}/>)}</div><p>“{review}”</p><div className="actions"><Avatar user={{name}}/><b>{name}</b></div></article>)}</div></motion.section></div></>;
}
export function About() {
  return <div className="wrap page"><PageTitle title="About Foodie Express" copy="Comfort food delivered around Jasaan."/><section className="about-grid"><Photo src={photos('1574071318508-1cdbab80d002')} alt="Freshly baked pizza" className="about-photo"/><div><h2>From our kitchen to your table</h2><p>Foodie Express brings together grilled burgers, rice meals, pizza, and desserts in one local menu. We prepare meals to order and pack them for delivery.</p><Link className="btn primary" to="/menu">Explore Menu <ArrowRight size={17}/></Link></div></section></div>;
}
export function Contact() {
  const {data}=useStore();
  const {email,phone,address,opening,closing}=data.settings;
  return <div className="wrap page"><PageTitle title="Contact Foodie Express" copy="Get help with an order or ask about the menu."/><div className="three-grid">{[[Mail,'Email',email,'mailto:'+email],[Phone,'Call',phone,'tel:'+phone.replaceAll(' ','')],[MapPin,'Delivery area',address,null]].map(([Icon,title,copy,url])=><article className="panel info-card" key={title}><span className="category-icon"><Icon size={23}/></span><h3>{title}</h3>{url?<a className="text-link" href={url}>{copy}</a>:<p>{copy}</p>}</article>)}</div><div className="panel block"><h3 className="actions"><Clock size={20}/> Opening hours</h3><p>Daily, {opening}–{closing}</p></div></div>;
}
