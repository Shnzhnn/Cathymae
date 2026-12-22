import {Link} from 'react-router-dom';
import {Bike,ClipboardList,Truck,PackageCheck,Wallet} from 'lucide-react';
import {motion} from 'framer-motion';
import {useStore} from '../../context/Store';
import {Stats} from '../../components/admin/AdminUI';
import {Empty,Status} from '../../components/common/UI';
import {DeliveryCard} from '../../components/rider/DeliveryCard';
import {useDeliveries} from '../../hooks/useDeliveries';
import {availability,earnings,rangeDeliveries} from '../../utils/delivery';
import {money} from '../../utils/format';

export function RiderDashboard() {
  const {data,user}=useStore();
  const {assigned,active,completed}=useDeliveries();
  const today=rangeDeliveries(completed,1);
  const hour=new Date().getHours();
  const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
  const messages=data.notifications.filter(n=>n.to===user.id).slice(0,4);
  return <>
    <motion.section className="panel rider-welcome" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>
      <div><Status value={availability(data,user)}/><h1>{greeting}, {user.name.split(' ')[0]}!</h1><p>Ready to deliver something delicious?</p></div><Bike className="rider-bike"/>
    </motion.section>
    <Stats items={[[ClipboardList,'Assigned Deliveries',assigned.length],[Truck,'Active Deliveries',Number(!!active)],[PackageCheck,'Completed Today',today.length],[Wallet,"Today's Earnings",money(earnings(today,1))]]}/>
    <div className="rider-grid">
      <section className="panel stack"><div className="line"><h2>New Delivery Assignments</h2><Link className="text-link" to="/rider/assignments">View all</Link></div>{assigned.length?assigned.slice(0,2).map(d=><DeliveryCard key={d.id} delivery={d} assignment/>):<Empty title="No new assignments"/>}</section>
      <section className="panel stack"><h2>Current Active Delivery</h2>{active?<><DeliveryCard delivery={active}/><Link className="btn primary" to="/rider/active-delivery">Open Active Delivery</Link></>:<Empty title="No active delivery"/>}</section>
      <section className="panel"><h2>Today's Delivery Summary</h2><p>{today.length} completed · {money(earnings(completed,1))} earned</p><div className="actions rider-page-links"><Link className="btn secondary small" to="/rider/earnings">View Earnings</Link></div><h2>Recent Completed Deliveries</h2>{completed.length?completed.slice(0,3).map(d=><p key={d.id}>{d.orderId} · {money(d.fee)}</p>):<p>Completed deliveries will appear here.</p>}</section>
      <section className="panel"><h2>Rider Notifications</h2>{messages.length?messages.map(n=><p key={n.id}>{n.body}</p>):<p>No delivery updates yet.</p>}</section>
    </div>
  </>;
}
