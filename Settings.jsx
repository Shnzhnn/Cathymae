import {useState} from 'react';
import {Save} from 'lucide-react';
import {useStore} from '../../context/Store';
import {Avatar,Field,PageTitle} from '../../components/common/UI';
import {formValues,uploadImage} from '../../utils/format';

export function SettingsPage() {
  const {user,data,change,notify}=useStore();
  const settings=data.settings;
  const [avatar,setAvatar]=useState(user.avatar);
  const [loading,setLoading]=useState(false);
  async function pick(file) {
    if(!file)return;
    setLoading(true);
    try{setAvatar(await uploadImage(file));}catch{notify('This image could not be opened.',true);}finally{setLoading(false);}
  }
  function submit(event) {
    event.preventDefault();
    const values=formValues(event);
    const adminEmail=values.adminEmail.trim().toLowerCase();
    const name=values.name.trim(),adminName=values.adminName.trim(),address=values.address.trim();
    if(!name||!adminName||!address)return notify('Fill in the names and business address.',true);
    if(data.users.some(person=>person.id!==user.id&&person.email===adminEmail))return notify('That email belongs to a customer account.',true);
    change(state=>({...state,settings:{name,address,phone:values.phone,email:values.email,opening:values.opening,closing:values.closing,fee:Number(values.fee),notifications:!!values.notifications},users:state.users.map(p=>p.id===user.id?{...p,name:adminName,email:adminEmail,avatar}:p)}),'Settings saved.');
  }
  return <><PageTitle title="Settings" copy="Manage your admin account and business details."/><form className="stack settings-form" onSubmit={submit}><section className="panel"><h2>Admin Profile</h2><div className="actions"><Avatar user={{...user,avatar}} size="large"/><Field label="Profile picture" type="file" accept="image/*" onChange={e=>pick(e.target.files[0])}/></div><div className="form-grid"><Field label="Admin name" name="adminName" required defaultValue={user.name}/><Field label="Admin email" name="adminEmail" type="email" required defaultValue={user.email}/></div></section>
  <section className="panel"><h2>Business Information</h2><div className="form-grid"><Field label="Business name" name="name" required defaultValue={settings.name}/><Field label="Business email" name="email" type="email" required defaultValue={settings.email}/><Field label="Business phone" name="phone" type="tel" required defaultValue={settings.phone}/><Field label="Business address" name="address" required defaultValue={settings.address}/><Field label="Opening time" name="opening" type="time" required defaultValue={settings.opening}/><Field label="Closing time" name="closing" type="time" required defaultValue={settings.closing}/><Field label="Default delivery fee (PHP)" name="fee" type="number" min="0" max="99999" step=".01" required defaultValue={settings.fee}/></div></section>
  <section className="panel"><h2>Notifications</h2><label className="check"><input type="checkbox" name="notifications" defaultChecked={settings.notifications}/> Show new order notifications</label></section>
  <div><button className="btn primary" disabled={loading}><Save size={18}/> Save Changes</button></div></form></>;
}
