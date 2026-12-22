import {useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useStore} from '../../context/Store';
import {PageTitle,Status} from '../../components/common/UI';
import {Table,SearchInput,Pagination,usePagination} from '../../components/admin/AdminUI';
import {AssignRiderModal} from '../../components/admin/RiderDialogs';
import {DeliveryDetails} from '../../components/rider/DeliveryCard';
import {canDispatch,currentDelivery,location,ongoing,riderLabel} from '../../utils/delivery';
import {dateLabel,match,money} from '../../utils/format';

const tabs=['Unassigned Orders','Assigned Deliveries','Active Deliveries','Completed Deliveries','Declined Assignments','Cancelled Assignments'];
export function DeliveriesPage() {
  const {data}=useStore();
  const [params,setParams]=useSearchParams();
  const query=params.get('q')||'';
  const [tab,setTab]=useState(query?'All Deliveries':tabs[0]);
  const [dialog,setDialog]=useState(null);
  const unassigned=data.orders.filter(o=>canDispatch(o)&&!currentDelivery(data,o.id)).map(order=>({id:order.id,order,status:'Unassigned'}));
  const deliveries=data.deliveries.map(d=>({...d,order:data.orders.find(o=>o.id===d.orderId)})).filter(d=>d.order);
  const lists=[unassigned,deliveries.filter(d=>d.status==='Assigned'),deliveries.filter(d=>ongoing.includes(d.status)),deliveries.filter(d=>d.status==='Delivered'),deliveries.filter(d=>d.status==='Declined'),deliveries.filter(d=>d.status==='Cancelled'),[...unassigned,...deliveries]];
  const labels=[...tabs,'All Deliveries'];
  const rows=lists[labels.indexOf(tab)].filter(d=>match(query,d.id,d.order.id,d.order.name,location(d.order),riderLabel(data,d.riderId)));
  const page=usePagination(rows);
  const chosenOrder=data.orders.find(o=>o.id===dialog?.orderId);
  const chosenDelivery=data.deliveries.find(d=>d.id===dialog?.deliveryId);
  return <><PageTitle title="Deliveries" copy="Assign riders and monitor pickup and drop-off progress."/>
    <div className="tabs">{labels.map((label,i)=><button key={label} className={'tab '+(tab===label?'active':'')} aria-pressed={tab===label} onClick={()=>{setTab(label);page.setPage(1);}}>{label} · {lists[i].length}</button>)}</div>
    <section className="panel admin-panel"><div className="filter-row"><SearchInput label="Search delivery, order or rider" value={query} onChange={v=>{setParams(v?{q:v}:{},{replace:true});page.setPage(1);}}/></div>
      <Table caption="Delivery management" columns={['Delivery ID','Order ID','Customer','Assigned rider','Address','Assigned on','Delivery status','Fee','Actions']} rows={page.rows} row={d=>[
        d.orderId?d.id:'—',d.order.id,d.order.name,riderLabel(data,d.riderId),location(d.order),d.assignedAt?dateLabel(d.assignedAt):'—',<Status value={d.status}/>,money(d.fee??d.order.fee),
        <div className="actions"><button className="btn secondary small" onClick={()=>setDialog({type:'view',orderId:d.order.id,deliveryId:d.orderId?d.id:null})}>View Details</button>
        {canDispatch(d.order)&&<button className="btn tint small" onClick={()=>setDialog({type:'assign',orderId:d.order.id})}>{currentDelivery(data,d.order.id)?'Reassign Rider':'Assign Rider'}</button>}</div>]}/><Pagination {...page}/></section>
    {chosenOrder&&dialog.type==='assign'&&<AssignRiderModal order={chosenOrder} onClose={()=>setDialog(null)}/>}
    {chosenOrder&&dialog.type==='view'&&<DeliveryDetails order={chosenOrder} delivery={chosenDelivery} onClose={()=>setDialog(null)}/>}</>;
}
