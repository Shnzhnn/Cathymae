import {useState} from 'react';
import {Bell} from 'lucide-react';
import {AnimatePresence,motion} from 'framer-motion';
import {useStore} from '../../context/Store';
import {dateLabel} from '../../utils/format';

export function Notifications() {
  const {user,data,workflow}=useStore();
  const [open,setOpen]=useState(false);
  const messages=data.notifications.filter(n=>n.to===user?.id);
  const count=messages.filter(n=>!n.read).length;
  return <div className="rider-notifications">
    <button className="icon-btn notification-toggle" aria-label={`Notifications, ${count} unread`} aria-expanded={open} onClick={()=>setOpen(!open)}><Bell size={20}/>{count>0&&<motion.i key={count} initial={{scale:.5}} animate={{scale:1}}/>}</button>
    <AnimatePresence>{open&&<motion.div className="nav-popover delivery-notifications" initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}}>
      <b>Delivery notifications</b><div className="notification-list">{messages.length?messages.slice(0,12).map(n=><p key={n.id}><strong>{n.body}</strong><small>{dateLabel(n.at)}{!n.read&&' · New'}</small></p>):<p>No delivery notifications yet.</p>}</div>
      {count>0&&<button onClick={()=>workflow({type:'read'})}>Mark all as read</button>}
    </motion.div>}</AnimatePresence>
  </div>;
}
