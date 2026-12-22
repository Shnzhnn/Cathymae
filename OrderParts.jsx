import {MapPin} from 'lucide-react';
import {Field,Photo,Status} from '../common/UI';
import {dateLabel,money} from '../../utils/format';

export function AddressFields({value={}}) {
  return <div className="form-grid"><Field label="Street address" name="street" autoComplete="street-address" required defaultValue={value.street} maxLength={120}/><Field label="Barangay" name="barangay" required defaultValue={value.barangay} maxLength={60}/><Field label="City or municipality" name="city" autoComplete="address-level2" required defaultValue={value.city} maxLength={60}/><Field label="Delivery instructions (optional)"><textarea name="instructions" maxLength={250} defaultValue={value.instructions} placeholder="Landmark, gate color, or drop-off instructions"/></Field></div>;
}
export function OrderSummary({amounts,items,children}) {
  return <aside className="panel order-summary"><h2>Order Summary</h2>
    {items&&<div className="summary-items">{items.map((item,index)=><div className="line" key={item.key||index}><span>{item.quantity} × {item.name}</span><b>{money(item.price*item.quantity)}</b></div>)}</div>}
    <div className="summary-totals"><div className="line"><span>Subtotal</span><b>{money(amounts.subtotal)}</b></div><div className="line"><span>Delivery fee</span><b>{money(amounts.fee)}</b></div><div className="line"><span>Discount</span><b>{amounts.discount?'−'+money(amounts.discount):money(0)}</b></div><div className="line total"><strong>Total</strong><strong>{money(amounts.total)}</strong></div></div>{children}
  </aside>;
}
export function OrderInfo({order}) {
  return <div className="stack"><div className="line"><span>{dateLabel(order.created)} · {order.payment}</span><Status value={order.status}/></div>
    <div className="delivery-info"><MapPin size={20}/><div><b>{order.name}</b><p>{order.street}, {order.barangay}, {order.city}</p><p>{order.email} · {order.phone}</p>{order.instructions&&<p>{order.instructions}</p>}</div></div>
    <div className="order-items">{order.items.map((item,index)=><div className="line" key={item.key||index}><div className="actions"><Photo src={item.image} className="thumb"/><div><b>{item.quantity} × {item.name}</b>{item.note&&<p>{item.note}</p>}</div></div><b>{money(item.price*item.quantity)}</b></div>)}</div>
    <OrderSummary amounts={order}/>
  </div>;
}
