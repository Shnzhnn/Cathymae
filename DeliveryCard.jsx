import {useState} from 'react';
import {Link} from 'react-router-dom';
import {MapPin,PackageCheck,Truck,Check,Clock} from 'lucide-react';
import {motion} from 'framer-motion';
import {useStore} from '../../context/Store';
import {Empty,Field,Modal,Status} from '../common/UI';
import {OrderInfo} from '../customer/OrderParts';
import {dateLabel,formValues,money} from '../../utils/format';
import {availability,deliveryStages,location} from '../../utils/delivery';

export function DeliveryDetails({delivery,order,onClose}) {
  return <Modal wide title={delivery?.id||order.id} onClose={onClose}>
    {delivery&&<><div className="line"><b>{order.id} · {money(delivery.fee)} delivery fee</b><Status value={delivery.status}/></div>
    <p>Pickup · {delivery.pickup} · Estimated delivery {delivery.eta}</p>
    {delivery.reason&&<p>Reason · {delivery.reason}</p>}{delivery.notes&&<p>Delivery notes · {delivery.notes}</p>}
    {delivery.collected&&<p>Simulated cash collection confirmed.</p>}
    <div className="actions">{delivery.history.map(({status,at},i)=><span key={i} title={dateLabel(at)}><Status value={status}/></span>)}</div></>}
    <OrderInfo order={order}/>
  </Modal>;
}

export function DeliveryCard({delivery,assignment=false}) {
  const {data,user,workflow}=useStore();
  const [modal,setModal]=useState('');
  const order=data.orders.find(o=>o.id===delivery.orderId);
  if(!order)return null;
  return <article className="panel rider-delivery">
    <div className="line"><div><h3>{order.id}</h3><p>{order.name} · {order.items.map(i=>i.quantity+' × '+i.name).join(', ')}</p></div><Status value={delivery.status}/></div>
    <div className="rider-stops"><p><PackageCheck size={17}/> <span><b>Pickup</b> {delivery.pickup}</span></p><p><MapPin size={17}/> <span><b>Drop-off</b> {location(order)}</span></p></div>
    <p>{delivery.eta} · {money(delivery.fee)} delivery fee · {order.payment} · {money(order.total)} order total</p>
    <div className="actions">
      <button className="btn secondary small" onClick={()=>setModal('detail')}>View Details</button>
      {assignment&&delivery.status==='Assigned'&&<><button className="btn primary small" disabled={availability(data,user)!=='Available'} onClick={()=>workflow({type:'accept',deliveryId:delivery.id},'Delivery accepted.')}>Accept Delivery</button><button className="btn secondary small deleting" onClick={()=>setModal('decline')}>Decline Delivery</button></>}
      {assignment&&delivery.status==='Accepted'&&<Link className="btn primary small" to="/rider/active-delivery">Active Delivery</Link>}
    </div>
    {modal==='detail'&&<DeliveryDetails delivery={delivery} order={order} onClose={()=>setModal('')}/>}
    {modal==='decline'&&<Modal title="Decline delivery?" onClose={()=>setModal('')}><form className="stack" onSubmit={e=>{e.preventDefault();const {reason}=formValues(e);if(workflow({type:'decline',deliveryId:delivery.id,reason},'Assignment returned to Admin.'))setModal('');}}>
      <p>Admin can assign another rider for {order.id}.</p><Field name="reason" label="Reason for declining" required maxLength={180} placeholder="For example, vehicle unavailable"/>
      <div className="actions"><button type="button" className="btn secondary" onClick={()=>setModal('')}>Cancel</button><button className="btn danger">Decline Delivery</button></div>
    </form></Modal>}
  </article>;
}
const icons=[Check,Clock,PackageCheck,Truck,Check];
export function ProgressTimeline({steps,index,icons:stepIcons=icons}) {
  return <ol className="timeline">{steps.map((step,i)=>{
    const Icon=stepIcons[i]||Check;
    return <motion.li key={step} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*.035}} aria-current={i===index?'step':undefined}
      className={(i<=index?'done ':'')+(i===index?'current':'')}><span><Icon size={18}/></span><div><b>{step}</b>{i===index&&<p>Current status</p>}</div></motion.li>;
  })}</ol>;
}

export function ActiveDeliveryCard({delivery}) {
  const {data,workflow}=useStore();
  const [confirm,setConfirm]=useState(false);
  const [completed,setCompleted]=useState(false);
  const order=data.orders.find(o=>o.id===delivery?.orderId);
  if(completed)return <Empty icon={Check} title="Delivery completed" copy="Your delivery fee has been added to earnings."><motion.div initial={{scale:.85}} animate={{scale:1}}><Link className="btn primary" to="/rider/history">View Delivery History</Link></motion.div></Empty>;
  if(!order)return <Empty title="No active delivery" copy="Accept an assignment to see pickup and drop-off details."><Link className="btn primary" to="/rider/assignments">View Assignments</Link></Empty>;
  const ready=order.status==='Ready for Pickup';
  const cod=order.payment==='Cash on Delivery';
  const step=delivery.status==='Accepted'&&ready?1:deliveryStages.indexOf(delivery.status);
  const action=(type,message)=>workflow({type,deliveryId:delivery.id},message);
  return <div className="rider-grid"><section className="panel"><h2>Delivery progress</h2>
      <ProgressTimeline steps={['Assignment Accepted',...deliveryStages.slice(1)]} index={step}/>
      {delivery.status==='Accepted'&&<><button className="btn primary full" disabled={!ready} onClick={()=>action('pickup','Pickup confirmed.')}>Confirm Pickup</button>{!ready&&<p>The kitchen will let you know when pickup is ready.</p>}</>}
      {delivery.status==='Picked Up'&&<button className="btn primary full" onClick={()=>action('start','Delivery started.')}>Start Delivery</button>}
      {delivery.status==='Out for Delivery'&&<button className="btn primary full" onClick={()=>setConfirm(true)}>Mark as Delivered</button>}
    </section><section className="panel"><h2>Pickup and drop-off</h2><p><b>{order.id}</b> · Pickup at {delivery.pickup} · {money(delivery.fee)} delivery fee</p><OrderInfo order={order}/></section>
    {confirm&&<Modal title="Confirm delivery" onClose={()=>setConfirm(false)}><form className="stack" onSubmit={e=>{e.preventDefault();const values=formValues(e);if(workflow({type:'complete',deliveryId:delivery.id,collected:!!values.collected,notes:values.notes},'Order delivered.')){setConfirm(false);setCompleted(true);}}}>
      {cod&&<label className="check"><input name="collected" type="checkbox" required/> I collected {money(order.total)} in simulated cash.</label>}
      <Field label="Delivery notes (optional)"><textarea name="notes" maxLength={300}/></Field>
      <div className="actions"><button type="button" className="btn secondary" onClick={()=>setConfirm(false)}>Cancel</button><button className="btn primary">Confirm Delivery</button></div>
    </form></Modal>}
  </div>;
}
