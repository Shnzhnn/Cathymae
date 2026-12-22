import {useEffect,useRef,useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {Bike,MapPin,Store,Plus,Minus,Scan} from 'lucide-react';
import {useStore} from '../../context/Store';
import {currentDelivery} from '../../utils/delivery';
import {Status} from '../common/UI';
import './delivery-map.css';

import {DeliveryMapArtwork,pickup,dropoff} from './DeliveryMapArtwork';
const demoDuration=60_000;
const pinPosition=({x,y})=>({left:x/6+"%",top:y/3.3+"%"});

export function DeliveryMap({order}) {
  const {data}=useStore();
  const delivery=currentDelivery(data,order.id);
  const rider=data.users.find(user=>user.id===delivery?.riderId);
  const routeRef=useRef(null);
  const reducedMotion=useReducedMotion();
  const [marker,setMarker]=useState({...pickup,progress:0});
  const [zoom,setZoom]=useState(1);
  const startedAt=Date.parse(delivery?.updated ?? order.updated);
  const cancelled=['Cancelled','Rejected'].includes(order.status);
  const status=delivery?.status;
  const moving=!cancelled&&status==='Out for Delivery';
  const delivered=!cancelled&&order.status==='Delivered';

  useEffect(()=>{
    if(!moving)return;
    const path=routeRef.current;
    const length=path.getTotalLength();
    const beginning=Number.isFinite(startedAt)?startedAt:Date.now();
    function update() {
      const progress=Math.min(.96,Math.max(0,(Date.now()-beginning)/demoDuration));
      const point=path.getPointAtLength(progress*length);
      setMarker({x:point.x,y:point.y,progress});
      return progress;
    }
    if(update()>=.96)return;
    const timer=window.setInterval(()=>{if(update()>=.96)window.clearInterval(timer);},reducedMotion?5000:300);
    return ()=>window.clearInterval(timer);
  },[moving,startedAt,reducedMotion]);

  const position=delivered?dropoff:moving?marker:pickup;
  const showRider=Boolean(rider)&&!cancelled;
  const description=cancelled?'Tracking ended for this order.':delivered?'The order has arrived at the drop-off.':moving?'Rider is on the way to your drop-off.':status==='Picked Up'?'Rider has picked up your food.':status==='Accepted'?'Rider is at the pickup location.':status==='Assigned'?'Waiting for the assigned rider to accept.':'The rider marker will appear after a rider is assigned.';
  return <section className="panel delivery-map" aria-label="Demo rider tracking">
    <div className="line"><h2>Rider tracking map</h2><span className="delivery-map-tag">Demo map</span></div>
    <div className="delivery-map-canvas">
      <div className="delivery-map-scene" style={{transform:'scale('+zoom+')'}}>
        <DeliveryMapArtwork routeRef={routeRef} progress={delivered?1:moving?marker.progress:0}/>
        <span className="delivery-map-pin pickup" style={pinPosition(pickup)} title="Foodie Express pickup"><Store size={16} aria-hidden="true"/></span>
        <span className="delivery-map-pin dropoff" style={pinPosition(dropoff)} title="Your drop-off"><MapPin size={18} aria-hidden="true"/></span>
        {showRider&&<span className={'delivery-map-rider'+(moving&&!reducedMotion?' is-moving':'')} style={pinPosition(position)} title={rider.name}><Bike size={19} aria-hidden="true"/><span className="sr-only">{rider.name}</span></span>}
      </div>
      <div className="delivery-map-controls" role="group" aria-label="Map view controls">
        <button type="button" aria-label="Zoom in" disabled={zoom>=1.4} onClick={()=>setZoom(Math.min(1.4,zoom+.2))}><Plus size={16}/></button>
        <button type="button" aria-label="Zoom out" disabled={zoom<=1} onClick={()=>setZoom(Math.max(1,zoom-.2))}><Minus size={16}/></button>
        <button type="button" aria-label="Fit full route" onClick={()=>setZoom(1)}><Scan size={16}/></button>
      </div>
    </div>
    <div className="delivery-map-legend"><span><Store size={15}/> Foodie Express pickup</span><span><MapPin size={15}/> Your drop-off</span>{showRider&&<span><Bike size={15}/> {rider.name}</span>}</div>
    <div className="line delivery-map-summary"><p>{description}</p><Status value={order.status}/></div>
    <p className="delivery-map-note">Illustrated route and simulated rider position. No live GPS.</p>
  </section>;
}
