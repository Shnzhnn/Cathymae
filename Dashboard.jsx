import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Activity,ArrowRight,CalendarDays,ClipboardList,HandCoins,Users,Utensils} from 'lucide-react';
import {useStore} from '../../context/Store';
import {orders as seedOrders,products as seedProducts,statuses,users as seedUsers} from '../../data/demo';
import {PageTitle,Status} from '../../components/common/UI';
import {Stats,Table} from '../../components/admin/AdminUI';
import {BestFoods,Breakdown,tally,trend,TrendChart,within} from '../../components/admin/Analytics';
import {dateLabel,money} from '../../utils/format';

export function Dashboard() {
  const {user,data}=useStore();
  const [range,setRange]=useState(14);
  const orders=within(data.orders,range);
  const delivered=within(data.orders.filter(o=>o.status==='Delivered'),range,'updated');
  const sum=rows=>rows.filter(o=>o.status==='Delivered').reduce((n,o)=>n+o.total,0);
  const orderData=statuses.map(name=>({name,value:orders.filter(o=>o.status===name).length})).filter(item=>item.value);
  const stats=[[ClipboardList,'Total Orders',128+data.orders.length-seedOrders.length],[HandCoins,'Total Revenue',money(24500+sum(data.orders)-sum(seedOrders))],[Users,'Total Customers',86+data.users.filter(u=>u.role==='customer').length-seedUsers.filter(u=>u.role==='customer').length],[Utensils,'Total Food Products',32+data.products.length-seedProducts.length]];
  const activity=data.activity.length?data.activity.slice(0,5):data.orders.slice(0,4).map(o=>({id:o.id,text:o.id+' · '+o.status,time:o.updated}));
  return <><PageTitle title="Dashboard" copy={'Welcome back, '+user.name+'!'} action={<div className="actions date-actions"><span className="pill"><CalendarDays size={16}/> {dateLabel(Date.now())}</span><select aria-label="Dashboard period" value={range} onChange={e=>setRange(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={14}>Last 14 days</option><option value={30}>Last 30 days</option></select></div>}/>
    <Stats items={stats}/><div className="dashboard-grid"><section className="panel"><h2>Sales Overview</h2><p>Revenue from delivered orders</p><TrendChart data={trend(delivered,range)} bars/></section><section className="panel"><h2>Order Status</h2><Breakdown data={orderData} label="Order status distribution"/></section></div>
    <div className="dashboard-grid"><section className="panel admin-panel"><div className="line"><h2>Recent Orders</h2><Link className="text-link" to="/admin/orders">See all <ArrowRight size={16}/></Link></div><Table caption="Recent orders" columns={['Order','Customer','Total','Status']} rows={orders.slice(0,5)} row={o=>[<Link className="text-link" to={'/admin/orders?q='+o.id}>{o.id}</Link>,o.name,money(o.total),<Status value={o.status}/>]}/></section>
    <section className="panel"><h2>Best-Selling Foods</h2><BestFoods items={tally(delivered)}/></section></div>
    <section className="panel activity-panel"><h2>Recent Activity</h2><div className="stack compact">{activity.map(item=><div className="line leaderboard" key={item.id}><div className="actions"><span className="stat-icon"><Activity size={18}/></span><b>{item.text}</b></div><span>{dateLabel(item.time)}</span></div>)}</div></section></>;
}
