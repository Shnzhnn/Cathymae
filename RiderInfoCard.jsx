import {Bike,Clock,Phone} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Avatar,Status} from '../common/UI';
import {currentDelivery} from '../../utils/delivery';

export function RiderInfoCard({order}) {
  const {data,notify}=useStore();
  const delivery=currentDelivery(data,order.id);
  const rider=data.users.find(p=>p.id===delivery?.riderId);
  if(['Rejected','Cancelled'].includes(order.status))return null;
  if(order.status==='Delivered'&&!delivery)return null;
  return <section className="panel stack"><h2>Rider Information</h2>{!rider?<p>We are preparing your order and arranging your delivery.</p>:delivery.status==='Assigned'?
    <div className="line"><p>{rider.name} has been assigned and is awaiting confirmation.</p><Status value="Assigned"/></div>:
    <><div className="actions"><Avatar user={rider} size="large"/><div><h3>{rider.name}</h3><p className="actions"><Bike size={16}/>{rider.vehicle} · {rider.plate}</p></div></div>
      {delivery.status!=='Delivered'&&<><p className="actions"><Clock size={16}/> Estimated delivery {delivery.eta}</p><button className="btn secondary small" onClick={()=>notify('Contact rider simulated. No message or call was sent.')}><Phone size={16}/> Contact Rider</button></>}
    </>}</section>;
}
