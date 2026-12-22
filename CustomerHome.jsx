import {Link} from 'react-router-dom';
import {ArrowRight, Bike, Heart, Utensils} from 'lucide-react';
import {useStore} from '../../context/Store';
import {CategoryRow,FoodGrid} from '../../components/customer/Products';
import {SectionTitle,Status} from '../../components/common/UI';
import {endStatuses} from '../../data/demo';
import {CustomerHero} from '../../components/customer/home/CustomerHero';
import './customer-home.css';

export function CustomerHome() {
  const {user,data,myOrders}=useStore();
  const activeOrder=myOrders.find(order=>!endStatuses.includes(order.status));
  const available=data.products.filter(product=>product.available);
  const picks=[...available.filter(product=>product.best),...available.filter(product=>!product.best)].slice(0,4);

  return <div className="customer-home">
    <CustomerHero products={data.products} name={user.name.trim().split(/\s+/)[0]} address={data.settings.address}/>

    <div className="wrap page customer-home-content">
      <div className="customer-shortcuts">
        <Link className="customer-shortcut" to={activeOrder?'/orders/'+activeOrder.id:'/orders'}>
          <span className="customer-shortcut-icon"><Bike size={23}/></span>
          <span><strong>{activeOrder?'Track your order':'My orders'}</strong><small>{activeOrder?activeOrder.id:'See your orders and delivery updates'}</small></span>
          {activeOrder?<Status value={activeOrder.status}/>:<ArrowRight size={18}/>}
        </Link>
        <Link className="customer-shortcut" to="/profile?tab=favorites">
          <span className="customer-shortcut-icon"><Heart size={22}/></span>
          <span><strong>Your favorites</strong><small>Find the dishes you saved</small></span><ArrowRight size={18}/>
        </Link>
      </div>

      <section className="customer-home-section">
        <SectionTitle title="Browse by category"/>
        <CategoryRow active="All Foods" revealOnScroll/>
      </section>
      <section className="customer-home-section">
        <SectionTitle title="Popular picks" action={<Link className="text-link" to="/menu">View full menu <ArrowRight size={17}/></Link>}/>
        <FoodGrid revealOnScroll items={picks} empty="No dishes available right now"/>
      </section>
      <aside className="customer-home-offer">
        <span className="customer-shortcut-icon"><Utensils size={22}/></span>
        <div><h2>Save 10% on your order</h2><p>Use <strong>FOODIE10</strong> at checkout.</p></div>
        <Link className="btn secondary" to="/menu">Browse menu <ArrowRight size={16}/></Link>
      </aside>
    </div>
  </div>;
}
