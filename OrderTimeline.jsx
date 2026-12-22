import {Clock,ClipboardList,ChefHat,PackageCheck,Truck,Bike,Check} from 'lucide-react';
import {stages} from '../../data/demo';
import {ProgressTimeline} from '../rider/DeliveryCard';

const labels=['Order Placed','Order Confirmed','Preparing Food','Ready for Pickup','Picked Up by Rider','Out for Delivery','Delivered'];
const icons=[Clock,ClipboardList,ChefHat,PackageCheck,Truck,Bike,Check];
export function OrderTimeline({status}) {
  const index=stages.indexOf(status);
  return index<0?<p className="form-error">This order was {status.toLowerCase()}.</p>:<ProgressTimeline steps={labels} icons={icons} index={index}/>;
}
