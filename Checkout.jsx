import {useState} from 'react';
import {Link,useNavigate,useParams} from 'react-router-dom';
import {Banknote,Check,Clock,Smartphone} from 'lucide-react';
import {motion} from 'framer-motion';
import {useStore} from '../../context/Store';
import {Empty,Field,PageTitle} from '../../components/common/UI';
import {AddressFields,OrderSummary} from '../../components/customer/OrderParts';
import {formValues,totals} from '../../utils/format';

export function Checkout() {
  const {cart,place,user,data,promo}=useStore();
  const [saved,setSaved]=useState('');
  const navigate=useNavigate();
  const address=user.addresses.find(a=>a.id===saved);
  if(!cart.length||cart.some(p=>!p.available))return <div className="wrap page"><Empty title="Review your cart" copy="Add available dishes to continue to checkout."><Link className="btn primary" to="/cart">View Cart</Link></Empty></div>;
  function submit(event) {
    event.preventDefault();
    const fields=formValues(event);
    for(const key in fields)fields[key]=fields[key].trim();
    const invalid=['name','street','barangay','city'].find(key=>!fields[key]);
    if(invalid) {
      const field=event.currentTarget.elements[invalid];
      field.setCustomValidity('Enter a value for this field.');
      field.addEventListener('input',()=>field.setCustomValidity(''),{once:true});
      field.reportValidity();
      return;
    }
    const reference=place(fields);
    if(reference)navigate('/success/'+reference,{replace:true});
  }
  return <div className="wrap page"><PageTitle title="Checkout" copy="Enter your delivery details and payment preference."/><form className="two-column" onSubmit={submit}><div className="stack">
    <section className="panel"><h2>Customer Information</h2><div className="form-grid"><Field label="Full name" name="name" autoComplete="name" defaultValue={user.name} required maxLength={80}/><Field label="Email address" name="email" type="email" autoComplete="email" defaultValue={user.email} required/><Field label="Mobile number" name="phone" type="tel" autoComplete="tel" defaultValue={user.phone} required pattern="[+0-9 ]{7,20}"/></div></section>
    <section className="panel"><h2>Delivery Address</h2>{user.addresses.length>0&&<Field label="Saved address"><select value={saved} onChange={e=>setSaved(e.target.value)}><option value="">Enter a new address</option>{user.addresses.map(a=><option value={a.id} key={a.id}>{a.street}, {a.city}</option>)}</select></Field>}<AddressFields key={saved} value={address}/></section>
    <section className="panel"><h2>Payment Method</h2><div className="stack compact">{[[Banknote,'Cash on Delivery'],[Smartphone,'GCash (simulation)']].map(([Icon,value],i)=><label className="payment-option" key={value}><input type="radio" name="payment" value={value} defaultChecked={!i}/><Icon size={21}/>{value}</label>)}</div><p>Payment is simulated for this demo.</p></section>
    </div><OrderSummary items={cart} amounts={totals(cart,data.settings.fee,promo)}><button className="btn primary full">Place Order</button></OrderSummary></form></div>;
}
export function OrderSuccess() {
  const {id}=useParams();
  const {myOrders}=useStore();
  const order=myOrders.find(o=>o.id===id);
  if(!order)return <div className="wrap page"><Empty title="Order not found"><Link className="btn primary" to="/orders">My Orders</Link></Empty></div>;
  return <div className="wrap page success-page"><motion.div className="success-check" initial={{scale:.35,opacity:0}} animate={{scale:1,opacity:1}} transition={{type:'spring',stiffness:280,damping:16}}><Check size={40}/></motion.div>
    <h1>Order Successful!</h1><p>Order <strong>{order.id}</strong> has been placed.</p><span className="pill"><Clock size={17}/> Estimated delivery in 25–35 minutes</span>
    <OrderSummary items={order.items} amounts={order}/><div className="actions justify-center"><Link to={'/orders/'+order.id} className="btn primary">Track Order</Link><Link to="/menu" className="btn secondary">Continue Shopping</Link></div></div>;
}
