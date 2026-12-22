import {mockRiders} from '../data/mockRiders.js';

export const preparation=['Pending','Confirmed','Preparing','Ready for Pickup'];
export const deliveryStages=['Accepted','Ready for Pickup','Picked Up','Out for Delivery','Delivered'];
export const ongoing=['Accepted','Picked Up','Out for Delivery'];
export const live=['Assigned',...ongoing];
export const finished=['Delivered','Declined','Cancelled'];
export const canDispatch=order=>['Preparing','Ready for Pickup'].includes(order?.status);
export const currentDelivery=(state,orderId)=>state.deliveries.find(d=>d.orderId===orderId&&(live.includes(d.status)||d.status==='Delivered'));
export const riderBusy=(state,riderId)=>state.deliveries.some(d=>d.riderId===riderId&&ongoing.includes(d.status));
export const availability=(state,rider)=>riderBusy(state,rider.id)?'Busy':rider.online&&rider.enabled?'Available':'Offline';
export const location=o=>[o.street,o.barangay,o.city].filter(Boolean).join(', ');
export const deliveryDay=value=>new Date(value).toLocaleDateString('sv-SE');
export const riderLabel=(state,id)=>state.users.find(p=>p.id===id)?.name||'Unassigned';
export const rangeDeliveries=(list,days)=> {
  const start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1);
  return list.filter(d=>d.status==='Delivered'&&Date.parse(d.updated)>=+start);
};
export const earnings=(list,days)=>rangeDeliveries(list,days).reduce((sum,d)=>sum+d.fee,0);

export function migrate(state) {
  if(state.deliveryVersion===1)return state;
  return {...state,deliveryVersion:1,deliveries:state.deliveries||[],notifications:state.notifications||[],
    users:[...state.users,...mockRiders.filter(r=>!state.users.some(u=>u.id===r.id||u.email===r.email))],
    orders:state.orders.map(o=>{
      const at=o.updated||o.created;
      const wasDispatched=['Picked Up','Out for Delivery'].includes(o.status);
      const needsRedispatch=wasDispatched&&!state.deliveries?.some(d=>d.orderId===o.id&&ongoing.includes(d.status));
      const status=o.status==='Ready for Delivery'||needsRedispatch?'Ready for Pickup':o.status;
      const history=(o.history||[{status:o.status,at}]).map(step=>step.status==='Ready for Delivery'?{...step,status:'Ready for Pickup'}:step);
      if(needsRedispatch)history.push({status,at,reason:'Migrated to rider dispatch'});
      return {...o,status,history};
    })};
}

export function applyWorkflow(state,actor,command,{at=new Date().toISOString(),makeId=()=>crypto.randomUUID()}={}) {
  const fail=message=>{throw new Error(message);};
  const rider=actor?.role==='rider'&&state.users.find(u=>u.id===actor.id&&u.role==='rider'&&u.enabled);
  const admin=actor?.role==='admin'&&state.users.some(u=>u.id===actor.id&&u.role==='admin');
  const delivery=state.deliveries.find(d=>d.id===command.deliveryId);
  const order=state.orders.find(o=>o.id===(delivery?.orderId||command.orderId));
  const next={...state,orders:[...state.orders],deliveries:[...state.deliveries],notifications:[...state.notifications]};
  function message(to,body,orderId=order?.id) {
    if(to)next.notifications.unshift({id:makeId(),to,body,orderId,at,read:false});
  }
  function updateOrder(status) {
    const value={...order,status,updated:at,history:[...(order.history||[{status:order.status,at:order.updated||order.created}]),{status,at}]};
    next.orders=next.orders.map(o=>o.id===order.id?value:o);
    next.activity=[{id:makeId(),time:at,text:order.id+' changed to '+status},...state.activity].slice(0,35);
    message(order.userId,order.id+' · '+status);
  }
  function updateDelivery(entry,status,extra={}) {
    const value={...entry,...extra,status,updated:at,history:[...entry.history,{status,at}]};
    next.deliveries=next.deliveries.map(d=>d.id===entry.id?value:d);
  }

  switch(command.type) {
    case 'preparation': {
      if(!admin||!order)fail('Only Admin can update food preparation.');
      const position=preparation.indexOf(order.status),value=command.status;
      if(position<0||!value||!(preparation[position+1]===value||value==='Cancelled'||(position===0&&value==='Rejected')))fail('That order status change is unavailable.');
      const assigned=currentDelivery(state,order.id);
      updateOrder(value);
      if(assigned&&value==='Cancelled') {
        updateDelivery(assigned,'Cancelled',{reason:'Order cancelled by Admin'});
        message(assigned.riderId,order.id+' was cancelled.');
      }
      if(assigned&&value==='Ready for Pickup')message(assigned.riderId,order.id+' is ready for pickup.');
      break;
    }
    case 'assign': {
      if(!admin||!canDispatch(order))fail('Only orders being prepared or ready for pickup can be assigned.');
      const previous=currentDelivery(state,order.id);
      if(previous&&!['Assigned','Accepted'].includes(previous.status))fail('This delivery has already left the pickup stage.');
      if(previous?.riderId===command.riderId)fail('Select a different rider.');
      const candidate=state.users.find(u=>u.id===command.riderId&&u.role==='rider');
      if(!candidate||availability(state,candidate)!=='Available')fail('Choose an active, available rider.');
      if(previous) {
        updateDelivery(previous,'Cancelled',{reason:'Reassigned by Admin'});
        message(previous.riderId,order.id+' was reassigned.');
      }
      next.deliveries.unshift({id:'DL-'+makeId().slice(0,8).toUpperCase(),orderId:order.id,riderId:candidate.id,status:'Assigned',assignedAt:at,updated:at,fee:order.fee,pickup:state.settings.address,eta: '25–35 min',history:[{status:'Assigned',at}]});
      message(candidate.id,'New delivery assignment · '+order.id);
      message(order.userId,'A rider was assigned to '+order.id+'.');
      break;
    }
    case 'accept':
    case 'decline':
    case 'pickup':
    case 'start':
    case 'complete': {
      if(!rider||!delivery||!order||delivery.riderId!==rider.id)fail('This delivery is unavailable.');
      const announce=text=>message('admin',rider.name+' '+text+' · '+order.id);
      if(command.type==='accept') {
        if(delivery.status!=='Assigned'||!rider.online||riderBusy(state,rider.id))fail('Go online and finish your active delivery before accepting.');
        updateDelivery(delivery,'Accepted');
        announce('accepted the delivery');
      } else if(command.type==='decline') {
        const reason=command.reason?.trim();
        if(delivery.status!=='Assigned'||!reason)fail('A pending assignment and decline reason are required.');
        updateDelivery(delivery,'Declined',{reason});
        announce('declined the delivery');
      } else if(command.type==='pickup') {
        if(delivery.status!=='Accepted'||order.status!=='Ready for Pickup')fail('Wait for the kitchen to mark this order ready.');
        updateDelivery(delivery,'Picked Up');
        updateOrder('Picked Up');
        announce('picked up the order');
      } else if(command.type==='start') {
        if(delivery.status!=='Picked Up'||order.status!=='Picked Up')fail('Confirm pickup before starting delivery.');
        updateDelivery(delivery,'Out for Delivery');
        updateOrder('Out for Delivery');
        announce('started delivery');
      } else {
        if(delivery.status!=='Out for Delivery'||order.status!=='Out for Delivery')fail('Start delivery before completing it.');
        if(order.payment==='Cash on Delivery'&&command.collected!==true)fail('Confirm simulated cash collection.');
        updateDelivery(delivery,'Delivered',{notes:command.notes?.trim()||'',collected:command.collected===true});
        updateOrder('Delivered');
        announce('delivered the order');
      }
      break;
    }
    case 'availability':
      if(!rider)fail('Only active riders can change availability.');
      next.users=state.users.map(u=>u.id===rider.id?{...u,online:!!command.online}:u);
      break;
    case 'save-rider': {
      if(!admin)fail('Only Admin can manage rider accounts.');
      const previous=state.users.find(u=>u.id===command.riderId&&u.role==='rider');
      if(command.riderId&&!previous)fail('Rider account unavailable.');
      const values=command.values;
      const email=values.email.trim().toLowerCase();
      if(state.users.some(u=>u.id!==previous?.id&&u.email===email))fail('This email already belongs to an account.');
      if(!values.enabled&&previous&&riderBusy(state,previous.id))fail('Complete or safely reassign the ongoing delivery first.');
      if(!values.name.trim()||!email||(!previous&&!values.password))fail('Enter a name, email and demo password.');
      const record={...previous,id:previous?.id||'RDR-'+makeId().slice(0,8).toUpperCase(),role:'rider',name:values.name.trim(),email,phone:values.phone,vehicle:values.vehicle,plate:values.plate,enabled:!!values.enabled,online:!!values.enabled&&(previous?.online??true),password:values.password||previous?.password};
      next.users=previous?state.users.map(u=>u.id===record.id?record:u):[...state.users,record];
      break;
    }
    case 'read':
      if(!actor)fail('Sign in to view notifications.');
      next.notifications=next.notifications.map(n=>n.to===actor.id?{...n,read:true}:n);
      break;
    default: fail('Unknown delivery action.');
  }
  return next;
}
