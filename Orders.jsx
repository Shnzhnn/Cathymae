import {AssignRiderModal,RiderDetailsModal} from '../../components/admin/RiderDialogs';
import {DeliveryDetails} from '../../components/rider/DeliveryCard';
import {preparation,canDispatch,currentDelivery,riderLabel} from '../../utils/delivery';
import {useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {Check,Eye,X} from 'lucide-react';
import {useStore} from '../../context/Store';
import {statuses} from '../../data/demo';
import {Confirm,Modal,PageTitle,Status} from '../../components/common/UI';
import {OrderInfo} from '../../components/customer/OrderParts';
import {Pagination,SearchInput,Table,usePagination} from '../../components/admin/AdminUI';
import {dateLabel,match,money} from '../../utils/format';

export function AdminOrders() {
  const {data,status}=useStore();
  const [params,setParams]=useSearchParams();
  const q=params.get('q')||'';
  const [filter,setFilter]=useState('');
  const [date,setDate]=useState('');
  const [detail,setDetail]=useState('');
  const [confirmation,setConfirmation]=useState(null);
  const [deliveryDialog,setDeliveryDialog]=useState(null);
  const orders=data.orders.filter(o=>match(q,o.id,o.name,o.email,o.items.map(i=>i.name))&&(!filter||o.status===filter)&&(!date||new Date(o.created).toLocaleDateString('sv-SE')===date));
  const pages=usePagination(orders);
  const selected=data.orders.find(o=>o.id===detail);
  function actions(order,full=false) {
    if(!preparation.includes(order.status))return null;
    const next=preparation[preparation.indexOf(order.status)+1];
    if(!full&&order.status!=='Pending')return null;
    return <div className="actions">{next&&<button className="btn tint small" onClick={()=>status(order.id,next)}><Check size={15}/>{next==='Confirmed'?'Accept Order':'Mark '+next}</button>}{order.status==='Pending'&&<button className="btn secondary small deleting" onClick={()=>{setDetail('');setConfirmation({id:order.id,value:'Rejected'});}}><X size={15}/> Reject Order</button>}{full&&<button className="btn secondary small" onClick={()=>{setDetail('');setConfirmation({id:order.id,value:'Cancelled'});}}>Cancel Order</button>}</div>;
  }
  const orderForDialog=data.orders.find(o=>o.id===deliveryDialog?.orderId);
  const riderForDialog=data.users.find(u=>u.id===deliveryDialog?.riderId);
  const deliveryForDialog=data.deliveries.find(d=>d.id===deliveryDialog?.deliveryId);
  return <><PageTitle title="Orders" copy="Review incoming orders and update delivery progress."/><section className="panel admin-panel">
    <div className="filter-row"><SearchInput value={q} label="Search orders" onChange={value=>{setParams(value?{q:value}:{},{replace:true});pages.setPage(1);}}/><select value={filter} aria-label="Order status" onChange={e=>{setFilter(e.target.value);pages.setPage(1);}}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select><input type="date" aria-label="Order date" value={date} onChange={e=>{setDate(e.target.value);pages.setPage(1);}}/>{date&&<button className="btn secondary small" onClick={()=>{setDate('');pages.setPage(1);}}>Clear date</button>}</div>
    <Table caption="Order management" columns={['Order ID','Customer','Ordered Items','Order Date','Total Amount','Payment Method','Order Status','Assigned Rider','Delivery Status','Actions']} rows={pages.rows} row={o=>{const d=currentDelivery(data,o.id);return [<b>{o.id}</b>,o.name,o.items.map(i=>i.quantity+' × '+i.name).join(', '),dateLabel(o.created),money(o.total),o.payment,<Status value={o.status}/>,d?<button className="text-link" aria-label="View Rider Details" onClick={()=>setDeliveryDialog({type:"rider",riderId:d.riderId})}>{riderLabel(data,d.riderId)}</button>:"Unassigned",<Status value={d?.status||"Unassigned"}/>,<div className="stack compact"><button className="btn secondary small" onClick={()=>setDetail(o.id)}><Eye size={15}/> View Details</button>{actions(o)}{canDispatch(o)&&<button className="btn tint small" onClick={()=>setDeliveryDialog({type:"assign",orderId:o.id})}>{d?"Reassign Rider":"Assign Rider"}</button>}{d&&<button className="btn secondary small" onClick={()=>setDeliveryDialog({type:"delivery",orderId:o.id,deliveryId:d.id})}>View Delivery Details</button>}</div>];}}/><Pagination {...pages}/>
  </section>{selected&&<Modal wide title={'Order '+selected.id} onClose={()=>setDetail('')}><OrderInfo order={selected}/>{actions(selected,true)}</Modal>}
  {orderForDialog&&deliveryDialog.type==="assign"&&<AssignRiderModal order={orderForDialog} onClose={()=>setDeliveryDialog(null)}/>}
  {riderForDialog&&<RiderDetailsModal rider={riderForDialog} onClose={()=>setDeliveryDialog(null)}/>}
  {orderForDialog&&deliveryForDialog&&<DeliveryDetails order={orderForDialog} delivery={deliveryForDialog} onClose={()=>setDeliveryDialog(null)}/>}
  {confirmation&&<Confirm title={confirmation.value==='Rejected'?'Reject order?':'Cancel order?'} description={'Update '+confirmation.id+' to '+confirmation.value.toLowerCase()+'.'} action={confirmation.value==='Rejected'?'Reject Order':'Cancel Order'} onClose={()=>setConfirmation(null)} onConfirm={()=>{status(confirmation.id,confirmation.value);setConfirmation(null);}}/>}</>;
}
