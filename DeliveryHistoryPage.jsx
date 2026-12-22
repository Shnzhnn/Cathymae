import {useState} from 'react';
import {useStore} from '../../context/Store';
import {PageTitle,Status} from '../../components/common/UI';
import {DeliveryDetails} from '../../components/rider/DeliveryCard';
import {Table,SearchInput,Pagination,usePagination} from '../../components/admin/AdminUI';
import {useDeliveries} from '../../hooks/useDeliveries';
import {deliveryDay,finished,location} from '../../utils/delivery';
import {dateLabel,match,money} from '../../utils/format';

export function DeliveryHistoryPage() {
  const {data}=useStore();
  const {mine}=useDeliveries();
  const [query,setQuery]=useState('');
  const [date,setDate]=useState('');
  const [status,setStatus]=useState('');
  const [details,setDetails]=useState('');
  const rows=mine.filter(d=>finished.includes(d.status)&&(!date||deliveryDay(d.updated)===date)&&(!status||d.status===status))
    .map(d=>({...d,order:data.orders.find(o=>o.id===d.orderId)})).filter(d=>d.order&&match(query,d.orderId,d.order.name,location(d.order)))
    .sort((a,b)=>Date.parse(b.updated)-Date.parse(a.updated));
  const page=usePagination(rows);
  const selected=rows.find(d=>d.id===details);
  return <><PageTitle title="Delivery History" copy="Review completed, declined, and cancelled deliveries."/><section className="panel">
    <div className="filter-row"><SearchInput label="Search deliveries" value={query} onChange={v=>{setQuery(v);page.setPage(1);}}/>
      <input type="date" aria-label="Delivery date" value={date} onChange={e=>{setDate(e.target.value);page.setPage(1);}}/>
      <select aria-label="Delivery status" value={status} onChange={e=>{setStatus(e.target.value);page.setPage(1);}}><option value="">All statuses</option>{finished.map(s=><option key={s}>{s}</option>)}</select></div>
    <Table caption="Rider delivery history" columns={['Order ID','Customer','Date','Address','Order amount','Delivery fee','Status','Actions']} rows={page.rows} row={d=>[d.orderId,d.order.name,dateLabel(d.updated),location(d.order),money(d.order.total),money(d.fee),<Status value={d.status}/>,<button className="btn secondary small" onClick={()=>setDetails(d.id)}>View Details</button>]}/>
    <Pagination {...page}/></section>{selected&&<DeliveryDetails delivery={selected} order={selected.order} onClose={()=>setDetails('')}/>}</>;
}
