import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useStore} from '../../context/Store';
import {Avatar,Field,Modal,PageTitle,Status} from '../../components/common/UI';
import {useDeliveries} from '../../hooks/useDeliveries';
import {availability} from '../../utils/delivery';
import {formValues,uploadImage} from '../../utils/format';

export function RiderProfilePage() {
  const {data,user,updateProfile,logout,notify}=useStore();
  const {completed}=useDeliveries();
  const [modal,setModal]=useState('');
  const [picture,setPicture]=useState(user.avatar);
  const [uploading,setUploading]=useState(false);
  const navigate=useNavigate();
  async function pick(file) {
    if(!file)return;
    setUploading(true);
    try{setPicture(await uploadImage(file));}catch{notify('Choose a supported image.',true);}finally{setUploading(false);}
  }
  function submit(event) {
    event.preventDefault();
    const v=formValues(event);
    if(modal==='password'){
      if(v.current!==user.password||v.password!==v.confirm)return notify('Check your current demo password and repeat the new password.',true);
      if(updateProfile({password:v.password}))setModal('');
    } else {
      if(!v.name.trim())return notify('Enter a name.',true);
      if(updateProfile({name:v.name.trim(),email:v.email.trim().toLowerCase(),phone:v.phone,vehicle:v.vehicle,plate:v.plate,avatar:picture}))setModal('');
    }
  }
  return <><PageTitle title="Rider Profile" copy="Manage your demo profile and vehicle details." action={<button className="btn secondary" onClick={()=>{logout();navigate('/login');}}>Logout</button>}/>
    <section className="panel stack"><div className="actions"><Avatar user={user} size="large"/><div><h2>{user.name}</h2><Status value={availability(data,user)}/></div></div>
      <dl className="profile-list">{[['Rider ID',user.id],['Email',user.email],['Phone',user.phone],['Vehicle',user.vehicle],['Plate number',user.plate],['Completed deliveries',completed.length]].map(([label,value])=><div key={label} className="contents"><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="actions"><button className="btn primary" onClick={()=>{setPicture(user.avatar);setModal('profile');}}>Edit Profile</button><button className="btn secondary" onClick={()=>setModal('password')}>Change Password</button><button className="btn secondary" onClick={()=>navigate('/rider/earnings')}>Earnings</button></div></section>
    {modal&&<Modal title={modal==='profile'?'Edit Rider Profile':'Change Demo Password'} onClose={()=>setModal('')}><form className="stack" onSubmit={submit}>
      {modal==='profile'?<><Avatar user={{...user,avatar:picture}} size="large"/><Field label="Profile picture" type="file" accept="image/*" onChange={e=>pick(e.target.files[0])}/>
        {[['name','Full name','text'],['email','Demo email','email'],['phone','Phone number','tel'],['vehicle','Vehicle type','text'],['plate','Vehicle plate','text']].map(([key,label,type])=><Field key={key} label={label} name={key} type={type} defaultValue={user[key]} maxLength={90} required/>)}</>:
        [['current','Current demo password'],['password','New demo password'],['confirm','Confirm demo password']].map(([key,label])=><Field key={key} label={label} name={key} type="password" minLength={6} required/>)}
      <button className="btn primary" disabled={uploading}>Save Changes</button>
    </form></Modal>}</>;
}
