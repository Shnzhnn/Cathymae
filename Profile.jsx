import {useState} from 'react';
import {Link,useNavigate,useSearchParams} from 'react-router-dom';
import {Heart,LogOut,MapPin,Plus,Trash2} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Avatar,Confirm,Empty,Field,Modal,PageTitle,Status} from '../../components/common/UI';
import {FoodGrid} from '../../components/customer/Products';
import {AddressFields} from '../../components/customer/OrderParts';
import {dateLabel,formValues,id,money,uploadImage} from '../../utils/format';

const tabs=[['Account','account'],['Addresses','addresses'],['Order History','orders'],['Favorites','favorites']];
export function Profile() {
  const {user,updateProfile,data,favoriteIds,myOrders,logout,notify}=useStore();
  const [params,setParams]=useSearchParams();
  const [dialog,setDialog]=useState('');
  const [editing,setEditing]=useState(null);
  const [avatar,setAvatar]=useState(user.avatar);
  const [uploading,setUploading]=useState(false);
  const [error,setError]=useState('');
  const navigate=useNavigate();
  const tab=params.get('tab')||'account';
  function open(value,item=null){setEditing(item);setError('');setAvatar(user.avatar);setDialog(value);}
  function saveProfile(event) {
    event.preventDefault();
    const values=formValues(event);
    const name=values.name.trim();
    if(!name)return setError('Enter your full name.');
    if(updateProfile({name,email:values.email.trim().toLowerCase(),phone:values.phone,avatar}))setDialog('');
  }
  async function pick(file) {
    if(!file)return;
    setError('');setUploading(true);
    try {setAvatar(await uploadImage(file));}catch{setError('This image could not be opened.');}finally{setUploading(false);}
  }
  function saveAddress(event) {
    event.preventDefault();
    const values=formValues(event);
    Object.keys(values).forEach(key=>{values[key]=values[key].trim();});
    if(!values.street||!values.barangay||!values.city)return setError('Enter a street, barangay and city.');
    const addresses=editing?user.addresses.map(a=>a.id===editing.id?{...a,...values}:a):[...user.addresses,{...values,id:id()}];
    if(updateProfile({addresses}))setDialog('');
  }
  function savePassword(event) {
    event.preventDefault();
    const values=formValues(event);
    if(values.current!==user.password)return setError('The current password is incorrect.');
    if(values.password!==values.confirm)return setError('Passwords must match.');
    if(updateProfile({password:values.password})) {notify('Demo password updated.');setDialog('');}
  }
  return <div className="wrap page"><PageTitle title="My Profile" copy="Manage your account, addresses and favorites." action={<button className="btn secondary" onClick={()=>{logout();navigate('/',{replace:true});}}><LogOut size={17}/> Logout</button>}/>
    <div className="tabs">{tabs.map(([name,value])=><button key={value} className={'tab '+(tab===value?'active':'')} onClick={()=>setParams({tab:value})} aria-pressed={tab===value}>{name}</button>)}</div>
    {tab==='account'&&<div className="two-column"><section className="panel stack"><div className="actions"><Avatar user={user} size="large"/><div><h2>{user.name}</h2><p>Customer account</p></div></div><dl className="profile-list"><dt>Email address</dt><dd>{user.email}</dd><dt>Phone number</dt><dd>{user.phone}</dd></dl><button className="btn primary" onClick={()=>open('profile')}>Edit Profile</button></section><section className="panel"><h2>Password</h2><p>Update your sign-in password for this demo account.</p><button className="btn secondary" onClick={()=>open('password')}>Change Password</button></section></div>}
    {tab==='addresses'&&<section className="stack"><div className="line"><h2>Saved delivery addresses</h2><button className="btn primary" onClick={()=>open('address')}><Plus size={17}/> Add Address</button></div>{user.addresses.length?user.addresses.map(a=><article className="panel line" key={a.id}><div className="actions"><MapPin size={21}/><div><b>{a.street}</b><p>{a.barangay}, {a.city}</p>{a.instructions&&<p>{a.instructions}</p>}</div></div><div className="actions"><button className="btn secondary small" onClick={()=>open('address',a)}>Edit</button><button className="icon-btn deleting" aria-label="Delete address" onClick={()=>open('delete',a)}><Trash2 size={19}/></button></div></article>):<Empty title="No saved addresses" copy="Save a delivery address to fill out checkout faster." icon={MapPin}/>}</section>}
    {tab==='orders'&&<section className="stack">{myOrders.length?myOrders.map(o=><article className="panel line" key={o.id}><div><h3>{o.id}</h3><p>{dateLabel(o.created)} · {money(o.total)}</p></div><div className="actions"><Status value={o.status}/><Link className="btn secondary small" to={'/orders/'+o.id}>View Order</Link></div></article>):<Empty title="No orders yet"><Link to="/menu" className="btn primary">Browse Menu</Link></Empty>}</section>}
    {tab==='favorites'&&(favoriteIds.length?<FoodGrid items={data.products.filter(p=>favoriteIds.includes(p.id))}/>:<Empty title="No favorites yet" copy="Tap the heart on any dish to save it here." icon={Heart}><Link to="/menu" className="btn primary">Browse Menu</Link></Empty>)}
    {dialog==='profile'&&<Modal title="Edit Profile" onClose={()=>setDialog('')}><form className="stack" onSubmit={saveProfile}><Avatar user={{...user,avatar}} size="large"/><Field label="Profile picture" type="file" accept="image/*" onChange={e=>pick(e.target.files[0])}/><Field label="Full name" name="name" required defaultValue={user.name}/><Field label="Email address" name="email" type="email" required defaultValue={user.email}/><Field label="Phone number" name="phone" type="tel" pattern="[+0-9 ]{7,20}" required defaultValue={user.phone}/>{error&&<p className="form-error">{error}</p>}<button className="btn primary" disabled={uploading}>Save Profile</button></form></Modal>}
    {dialog==='address'&&<Modal title={editing?'Edit Address':'Add Address'} onClose={()=>setDialog('')}><form className="stack" onSubmit={saveAddress}><AddressFields value={editing||undefined}/>{error&&<p className="form-error">{error}</p>}<button className="btn primary">Save Address</button></form></Modal>}
    {dialog==='delete'&&<Confirm title="Remove this address?" description={editing.street+', '+editing.city} action="Remove Address" onClose={()=>setDialog('')} onConfirm={()=>{if(updateProfile({addresses:user.addresses.filter(a=>a.id!==editing.id)}))setDialog('');}}/>}
    {dialog==='password'&&<Modal title="Change Password" onClose={()=>setDialog('')}><form className="stack" onSubmit={savePassword}><Field label="Current password" name="current" type="password" autoComplete="current-password" required/><Field label="New password" name="password" type="password" autoComplete="new-password" minLength={6} required/><Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" required/>{error&&<p className="form-error" role="alert">{error}</p>}<button className="btn primary">Save Password</button></form></Modal>}
    </div>;
}
