import {useState} from 'react';
import {Users,Check,Clock,Power,Plus} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Avatar,Confirm,PageTitle,Status} from '../../components/common/UI';
import {Stats,Table,SearchInput,Pagination,usePagination} from '../../components/admin/AdminUI';
import {RiderDetailsModal,RiderFormModal} from '../../components/admin/RiderDialogs';
import {availability,riderBusy} from '../../utils/delivery';
import {match} from '../../utils/format';

export function RidersPage() {
  const {data,workflow}=useStore();
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('');
  const [account,setAccount]=useState('');
  const [dialog,setDialog]=useState(null);
  const riders=data.users.filter(r=>r.role==='rider');
  const count=value=>riders.filter(r=>availability(data,r)===value).length;
  const rows=riders.filter(r=>match(query,r.id,r.name,r.phone,r.vehicle,r.plate)&&(!filter||availability(data,r)===filter)&&(!account||r.enabled===(account==='Active')));
  const page=usePagination(rows);
  const selected=riders.find(r=>r.id===dialog?.id);
  return <><PageTitle title="Riders" copy="Manage delivery accounts, vehicles and availability." action={<button className="btn primary" onClick={()=>setDialog({type:'form'})}><Plus size={18}/> Add Rider</button>}/>
    <Stats items={[[Users,'Total Riders',riders.length],[Check,'Available Riders',count('Available')],[Clock,'Busy Riders',count('Busy')],[Power,'Offline Riders',count('Offline')]]}/>
    <section className="panel admin-panel"><div className="filter-row"><SearchInput label="Search riders" value={query} onChange={v=>{setQuery(v);page.setPage(1);}}/>
    <select aria-label="Rider availability" value={filter} onChange={e=>{setFilter(e.target.value);page.setPage(1);}}><option value="">All availability</option>{['Available','Busy','Offline'].map(s=><option key={s}>{s}</option>)}</select>
    <select aria-label="Account status" value={account} onChange={e=>{setAccount(e.target.value);page.setPage(1);}}><option value="">All accounts</option><option>Active</option><option>Inactive</option></select></div>
    <Table caption="Rider management" columns={['Rider ID','Full name','Contact','Vehicle','Plate','Availability','Completed','Account','Actions']} rows={page.rows} row={r=>[r.id,<div className="actions nowrap"><Avatar user={r}/><b>{r.name}</b></div>,r.phone,r.vehicle,r.plate,<Status value={availability(data,r)}/>,data.deliveries.filter(d=>d.riderId===r.id&&d.status==='Delivered').length,<Status value={r.enabled?'Active':'Inactive'}/>,<div className="actions"><button className="btn secondary small" onClick={()=>setDialog({type:'details',id:r.id})}>View Details</button><button className="btn secondary small" onClick={()=>setDialog({type:'form',id:r.id})}>Edit Rider</button><button className="btn tint small" disabled={r.enabled&&riderBusy(data,r.id)} onClick={()=>setDialog({type:'account',id:r.id})}>{r.enabled?'Deactivate':'Activate'}</button></div>]}/><Pagination {...page}/></section>
    {dialog?.type==='form'&&<RiderFormModal rider={selected} onClose={()=>setDialog(null)}/>}
    {dialog?.type==='details'&&selected&&<RiderDetailsModal rider={selected} onClose={()=>setDialog(null)}/>}
    {dialog?.type==='account'&&selected&&<Confirm title={selected.enabled?'Deactivate rider?':'Activate rider?'} description={selected.name} action={selected.enabled?'Deactivate':'Activate'} onClose={()=>setDialog(null)} onConfirm={()=>{if(workflow({type:'save-rider',riderId:selected.id,values:{...selected,enabled:!selected.enabled}},'Rider account updated.'))setDialog(null);}}/>}</>;
}
