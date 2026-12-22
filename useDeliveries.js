import {useStore} from '../context/Store';
import {ongoing} from '../utils/delivery';

export function useDeliveries() {
  const {data,user}=useStore();
  const mine=data.deliveries.filter(d=>d.riderId===user.id);
  return {mine,active:mine.find(d=>ongoing.includes(d.status)),assigned:mine.filter(d=>d.status==='Assigned'),completed:mine.filter(d=>d.status==='Delivered')};
}
