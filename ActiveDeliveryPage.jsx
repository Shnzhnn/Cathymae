import {PageTitle} from '../../components/common/UI';
import {ActiveDeliveryCard} from '../../components/rider/DeliveryCard';
import {useDeliveries} from '../../hooks/useDeliveries';

export function ActiveDeliveryPage() {
  const {active}=useDeliveries();
  return <><PageTitle title="Active Delivery" copy="Confirm pickup, start delivery, and record the drop-off."/><ActiveDeliveryCard delivery={active}/></>;
}
