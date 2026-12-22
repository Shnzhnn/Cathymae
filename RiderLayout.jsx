import {useState} from 'react';
import {Link,NavLink,Outlet,useLocation,useNavigate} from 'react-router-dom';
import {Bike,ClipboardList,History,House,LogOut,Truck,User,Wallet,ChevronDown} from 'lucide-react';
import {motion} from 'framer-motion';
import {useStore} from '../context/Store';
import {Avatar,Brand,PageMotion,Status} from '../components/common/UI';
import {Notifications} from '../components/rider/Notifications';
import {availability} from '../utils/delivery';
import '../styles/rider.css';

const links=[
  ['Dashboard','dashboard',House,'Home'],['Assigned Deliveries','assignments',ClipboardList,'Deliveries'],
  ['Active Delivery','active-delivery',Truck],['Delivery History','history',History,'History'],
  ['Earnings','earnings',Wallet],['Profile','profile',User,'Profile'],
];
export function RiderLayout() {
  const {data,user,workflow,logout}=useStore();
  const {pathname}=useLocation();
  const navigate=useNavigate();
  const [profile,setProfile]=useState(false);
  const current=links.find(([,slug])=>pathname==='/rider/'+slug)?.[0]||'Dashboard';
  const signOut=()=>{logout();navigate('/login');};
  const renderLinks=mobile=>links.filter(link=>!mobile||link[3]).map(([label,slug,Icon,short])=><NavLink end to={'/rider/'+slug} key={slug}><Icon size={20}/><span>{mobile?short:label}</span></NavLink>);
  return <div className="rider-shell">
    <a className="skip-link" href="#rider-main">Skip to content</a>
    <header className="rider-top"><Brand to="/rider/dashboard"/><strong className="rider-top-title">{current}</strong>
      <div className="actions rider-top-actions">
        <button className="rider-availability" type="button" role="switch" aria-checked={user.online} aria-label="Rider online availability" onClick={()=>workflow({type:'availability',online:!user.online},user.online?'You are offline.':'You are online.')}><span className="switch-track"><motion.i layout transition={{duration:.18}}/></span><b>{user.online?'Online':'Offline'}</b></button>
        <Notifications/>
        <div className="rider-notifications"><button className="profile-toggle" aria-label="Rider account menu" aria-expanded={profile} onClick={()=>setProfile(!profile)}><Avatar user={user}/><ChevronDown size={15}/></button>
          {profile&&<div className="nav-popover"><b>{user.name}</b><Status value={availability(data,user)}/><Link to="/rider/profile" onClick={()=>setProfile(false)}>Profile</Link><button onClick={signOut}>Logout</button></div>}
        </div>
      </div>
    </header>
    <div className="rider-body"><aside className="rider-side"><div className="rider-side-label"><Bike size={19}/> Rider workspace</div><nav aria-label="Rider navigation">{renderLinks(false)}</nav><button onClick={signOut}><LogOut size={19}/> Logout</button></aside>
      <main id="rider-main" className="rider-main"><PageMotion route={pathname}><Outlet/></PageMotion></main>
    </div>
    <nav className="rider-bottom" aria-label="Mobile rider navigation">{renderLinks(true)}</nav>
  </div>;
}
