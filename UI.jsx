import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Check, CircleAlert, CookingPot, PackageOpen, Utensils, X} from 'lucide-react';
import {initials} from '../../utils/format';
import {useStore} from '../../context/Store';
import {photos} from '../../data/demo';

export function Brand({to='/'}) {
  return <Link className="brand" to={to}><span className="brand-mark"><CookingPot size={21}/></span><span>Foodie<span>Express</span></span></Link>;
}
export function PageTitle({title,copy,action}) {
  return <header className="page-title"><div><h1>{title}</h1>{copy&&<p>{copy}</p>}</div>{action}</header>;
}
export function SectionTitle({title,copy,action}) {
  return <header className="section-title"><div>{copy&&<span className="eyebrow">{copy}</span>}<h2>{title}</h2></div>{action}</header>;
}
export function Photo({src,alt='',className='',eager=false}) {
  const [failed,setFailed]=useState('');
  return <div className={'photo '+className}>
    <Utensils className="photo-fallback" aria-hidden="true"/>
    {src&&failed!==src&&<img src={src} alt={alt} loading={eager?'eager':'lazy'} onError={()=>setFailed(src)}/>}
  </div>;
}
export function Avatar({user,size=''}) {
  return <span className={'avatar '+size}>{user?.avatar?<img src={user.avatar} alt=""/>:initials(user?.name)}</span>;
}
export function Modal({title,onClose,children,wide=false}) {
  const dialog=useRef();
  useEffect(()=>{
    const element=dialog.current;
    element.showModal();
    return ()=>{if(element.open)element.close();};
  },[]);
  return <dialog ref={dialog} aria-label={title} className={wide?'modal wide':'modal'} onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
    <motion.div initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}} className="modal-body">
      <header><h2>{title}</h2><button className="icon-btn" onClick={onClose} aria-label="Close dialog"><X size={20}/></button></header>
      {children}
    </motion.div>
  </dialog>;
}
export function Empty({title,copy,children,icon:Icon=PackageOpen}) {
  return <div className="empty"><span className="empty-icon"><Icon size={32}/></span><h3>{title}</h3>{copy&&<p>{copy}</p>}{children}</div>;
}
export function Status({value}) {
  return <span className={'status status-'+value.toLowerCase().replaceAll(' ','-')}><i/>{value}</span>;
}
export function Toast() {
  const {toast}=useStore();
  return toast&&<motion.div className={'toast '+(toast.error?'error':'')} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} role="status">
    {toast.error?<CircleAlert size={20}/>:<Check size={20}/>} {toast.message}
  </motion.div>;
}
export function Field({label,children,...props}) {
  return <label className="field"><span>{label}</span>{children||<input {...props}/>}</label>;
}
export function PageMotion({children,route}) {
  return <motion.div key={route} initial={{opacity:0,y:7}} animate={{opacity:1,y:0}} transition={{duration:.22}}>{children}</motion.div>;
}
export function Confirm({title,description,action,onClose,onConfirm}) {
  return <Modal title={title} onClose={onClose}><p>{description}</p><div className="actions justify-end"><button className="btn secondary" onClick={onClose}>Keep editing</button><button className="btn danger" onClick={onConfirm}>{action}</button></div></Modal>;
}
export const heroPhoto=photos('1568901346375-23c9450c58cd');

