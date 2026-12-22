import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {Eye} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Avatar,Empty,Modal,PageTitle,Status} from '../../components/common/UI';
import {Pagination,SearchInput,Table,usePagination} from '../../components/admin/AdminUI';
import {dateLabel,match,money} from '../../utils/format';

export function Customers() {
  const {data}=useStore();
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('');
  const [detail,setDetail]=useState(null);
  const navigate=useNavigate();
  const ordersFor=userId=>data.orders.filter(o=>o.userId===userId);
  const rows=data.users.filter(u=>u.role==='customer'&&match(query,u.id,u.name,u.email,u.phone)&&(!filter||Boolean(ordersFor(u.id).length)===(filter==='ordered')));
  const pages=usePagination(rows,6);
  const selected=data.users.find(person=>person.id===detail?.id);
  const actions=user=><div className="actions"><button className="btn secondary small" onClick={()=>setDetail({id:user.id,orders:false})}><Eye size={15}/> View Profile</button><button className="btn tint small" onClick={()=>setDetail({id:user.id,orders:true})}>View Orders</button></div>;
  return <><PageTitle title="Customers" copy="Find customer details and review their order history."/><section className="panel admin-panel">
    <div className="filter-row"><SearchInput label="Search customers" value={query} onChange={value=>{setQuery(value);pages.setPage(1);}}/><select aria-label="Filter customers by order history" value={filter} onChange={e=>{setFilter(e.target.value);pages.setPage(1);}}><option value="">All customers</option><option value="ordered">With orders</option><option value="new">No orders yet</option></select></div>
    <Table caption="Customer management" columns={['Customer ID','Full Name','Email Address','Phone Number','Total Orders','Registration Date','Actions']} rows={pages.rows} row={u=>[u.id,<div className="actions nowrap"><Avatar user={u}/><b>{u.name}</b></div>,u.email,u.phone,ordersFor(u.id).length,dateLabel(u.created),actions(u)]}/><Pagination {...pages}/>
    </section>{selected&&<Modal wide title={detail.orders?selected.name+' · Orders':selected.name} onClose={()=>setDetail(null)}>
      {detail.orders?(ordersFor(selected.id).length?<div className="stack">{ordersFor(selected.id).map(o=><article className="panel line" key={o.id}><div><b>{o.id}</b><p>{dateLabel(o.created)} · {money(o.total)}</p></div><div className="actions"><Status value={o.status}/><button className="btn secondary small" onClick={()=>navigate('/admin/orders?q='+o.id)}>Review Order</button></div></article>)}</div>:<Empty title="No orders yet"/>):<><div className="actions"><Avatar user={selected} size="large"/><div><h3>{selected.name}</h3><p>{selected.id}</p></div></div><dl className="profile-list"><dt>Email address</dt><dd>{selected.email}</dd><dt>Phone number</dt><dd>{selected.phone}</dd><dt>Registered</dt><dd>{dateLabel(selected.created)}</dd><dt>Saved addresses</dt><dd>{selected.addresses.length}</dd></dl><button className="btn primary" onClick={()=>setDetail({...detail,orders:true})}>View Customer Orders</button></>}
    </Modal>}</>;
}
