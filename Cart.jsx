import {useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ShoppingBag,Trash2} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Empty,PageTitle,Photo} from '../../components/common/UI';
import {Stepper} from '../../components/customer/Products';
import {OrderSummary} from '../../components/customer/OrderParts';
import {money,totals} from '../../utils/format';

export function Cart() {
  const {data,cart,quantity,promo,setPromo}=useStore();
  const [code,setCode]=useState(promo);
  const [error,setError]=useState('');
  const available=cart.every(p=>p.available);
  return <div className="wrap page"><PageTitle title="My Cart" copy={cart.length?'Review your items before checkout.':undefined}/>
    {!cart.length?<Empty title="Your cart is empty" copy="Add a favorite from the menu to get started." icon={ShoppingBag}><Link className="btn primary" to="/menu">Browse Menu <ArrowRight size={17}/></Link></Empty>:
      <div className="two-column"><div className="stack"><div className="panel cart-items">{cart.map(item=><article className="cart-item" key={item.key}><Photo src={item.image} alt={item.name} className="cart-photo"/><div className="cart-copy"><h3>{item.name}</h3><b className="price">{money(item.price)}</b>{item.note&&<p>{item.note}</p>}{!item.available&&<p className="form-error">This dish is currently sold out.</p>}</div><Stepper quantity={item.quantity} onChange={value=>quantity(item.key,value)} max={item.available?99:item.quantity}/><button className="icon-btn deleting" onClick={()=>quantity(item.key,0)} aria-label={'Remove '+item.name}><Trash2 size={19}/></button></article>)}</div><Link className="text-link" to="/menu"><ArrowLeft size={17}/> Continue Shopping</Link></div>
      <OrderSummary amounts={totals(cart,data.settings.fee,promo)}><form className="promo-form" onSubmit={e=>{e.preventDefault();const current=code.trim().toUpperCase();if(current&&current!=='FOODIE10'){setError('That promo code is invalid.');return;}setError('');setPromo(current);}}><input aria-label="Promo code" placeholder="Promo code" value={code} onChange={e=>setCode(e.target.value)}/><button className="btn secondary">Apply</button></form>
      {error&&<p className="form-error" role="alert">{error}</p>}{promo&&<button className="text-link" onClick={()=>{setCode('');setError('');setPromo('');}}>Remove {promo}</button>}
      {available?<Link className="btn primary full" to="/checkout">Proceed to Checkout <ArrowRight size={18}/></Link>:<p className="form-error">Remove sold out items to continue.</p>}</OrderSummary></div>}</div>;
}
