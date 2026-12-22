import {Link} from 'react-router-dom';
import {useStore} from '../../context/Store';
import {PageTitle,Empty} from '../../components/common/UI';
import {DeliveryCard} from '../../components/rider/DeliveryCard';
import {useDeliveries} from '../../hooks/useDeliveries';

export function AssignedDeliveriesPage() {
  const {user}=useStore();
  const {assigned,active}=useDeliveries();
  return <><PageTitle title="Assigned Deliveries" copy={user.online?'Review delivery requests from Admin.':'Go online before accepting a delivery.'}
    action={<Link className="btn secondary" to="/rider/active-delivery">Active Delivery</Link>}/>
    {assigned.length||active?<div className="stack">{[...assigned,...(active?[active]:[])].map(d=><DeliveryCard key={d.id} delivery={d} assignment/>)}</div>:<Empty title="No assigned deliveries" copy="New delivery assignments from Admin will appear here."/>}</>;
}
