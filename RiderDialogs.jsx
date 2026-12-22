import {useState} from 'react';
import {useStore} from '../../context/Store';
import {Avatar,Field,Modal,Status} from '../common/UI';
import {availability,currentDelivery,location,riderLabel} from '../../utils/delivery';
import {formValues,money} from '../../utils/format';

export function RiderFormModal({rider,onClose}) {
  const {workflow}=useStore();
  return <Modal title={rider?'Edit Rider':'Add Rider'} onClose={onClose}><form className="stack" onSubmit={e=>{e.preventDefault();const values=formValues(e);values.enabled=values.account==='active';if(workflow({type:'save-rider',riderId:rider?.id,values},'Rider account saved.'))onClose();}}>
    <p>Use fictional contact information and a demo password.</p>
    <div className="form-grid">{[['name','Full name','text'],['email','Demo email','email'],['phone','Phone number','tel'],['vehicle','Vehicle type','text'],['plate','Vehicle plate number','text']].map(([key,label,type])=><Field key={key} label={label} name={key} type={type} defaultValue={rider?.[key]} maxLength={90} required/>)}
    <Field label={rider?'New demo password (optional)':'Demo password'} name="password" type="password" autoComplete="new-password" minLength={6} required={!rider}/>
    <Field label="Account status"><select name="account" defaultValue={rider?.enabled===false?'inactive':'active'}><option value="active">Active</option><option value="inactive">Inactive</option></select></Field></div>
    <div className="actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary">Save Rider</button></div>
  </form></Modal>;
}

export function RiderDetailsModal({rider,onClose}) {
  const {data}=useStore();
  const count=data.deliveries.filter(d=>d.riderId===rider.id&&d.status==='Delivered').length;
  return <Modal title="Rider details" onClose={onClose}><div className="actions"><Avatar user={rider} size="large"/><div><h3>{rider.name}</h3><p>{rider.id}</p></div></div>
    <dl className="profile-list"><dt>Demo email</dt><dd>{rider.email}</dd><dt>Phone number</dt><dd>{rider.phone}</dd><dt>Vehicle</dt><dd>{rider.vehicle} · {rider.plate}</dd><dt>Completed deliveries</dt><dd>{count}</dd></dl>
    <div className="actions"><Status value={availability(data,rider)}/><Status value={rider.enabled?'Active':'Inactive'}/></div></Modal>;
}

export function AssignRiderModal({order,onClose}) {
  const {data,workflow}=useStore();
  const previous=currentDelivery(data,order.id);
  const [selection,setSelection]=useState('');
  const riders=data.users.filter(r=>r.role==='rider'&&availability(data,r)==='Available'&&r.id!==previous?.riderId);
  return <Modal wide title={previous?'Reassign Rider':'Assign Rider'} onClose={onClose}><form className="stack" onSubmit={e=>{e.preventDefault();if(workflow({type:'assign',orderId:order.id,riderId:selection},'Rider assigned.'))onClose();}}>
    <div><b>{order.id} · {order.name}</b><p>{location(order)}</p><p>{order.items.map(item=>item.quantity+' × '+item.name).join(', ')} · {money(order.total)}</p>{previous&&<p>Currently assigned to {riderLabel(data,previous.riderId)}</p>}</div>
    {riders.length?<fieldset className="stack compact"><legend>Available riders</legend>{riders.map(r=><label key={r.id} className="payment-option"><input type="radio" name="rider" value={r.id} checked={selection===r.id} required onChange={()=>setSelection(r.id)}/><Avatar user={r}/><span>{r.name}<small className="block">{data.deliveries.filter(d=>d.riderId===r.id&&d.status==='Assigned').length} awaiting response</small></span><Status value="Available"/></label>)}</fieldset>:<p>No available riders. Check rider availability and try again.</p>}
    <div className="actions"><button type="button" className="btn secondary" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!riders.some(r=>r.id===selection)}>Confirm Assignment</button></div>
  </form></Modal>;
}
