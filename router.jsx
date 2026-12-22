import {Children,createContext,useContext,useEffect,useState} from 'react';

const History=createContext(null);
const Branch=createContext(null);
function getLocation() {
  return {pathname:window.location.pathname.replace(/\/$/,'')||'/',search:window.location.search,state:window.history.state?.foodie};
}
export function BrowserRouter({children}) {
  const [location,setLocation]=useState(getLocation);
  useEffect(()=>{
    const sync=()=>setLocation(getLocation());
    window.addEventListener('popstate',sync);
    return ()=>window.removeEventListener('popstate',sync);
  },[]);
  function navigate(to,{replace=false,state}={}) {
    window.history[replace?'replaceState':'pushState']({foodie:state},'',to);
    setLocation(getLocation());
  }
  return <History.Provider value={{location,navigate}}>{children}</History.Provider>;
}
export const useLocation=()=>useContext(History).location;
export const useNavigate=()=>useContext(History).navigate;
export const useParams=()=>useContext(Branch)?.params||{};
export function useSearchParams() {
  const {search,pathname}=useLocation();
  const navigate=useNavigate();
  return [new URLSearchParams(search),(value,options)=>{const next=new URLSearchParams(value).toString();navigate(pathname+(next?'?'+next:''),options);}];
}
export function Link({to,state,replace,onClick,children,...props}) {
  const navigate=useNavigate();
  return <a href={to} {...props} onClick={event=>{
    onClick?.(event);
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||props.target)return;
    event.preventDefault();
    navigate(to,{replace,state});
  }}>{children}</a>;
}
export function NavLink({to,end,className='',...props}) {
  const {pathname}=useLocation();
  const active=pathname===to||(!end&&pathname.startsWith(to+'/'));
  return <Link to={to} className={className+(active?' active':'')} aria-current={active?'page':undefined} {...props}/>;
}
export function Navigate({to,state,replace}) {
  const navigate=useNavigate();
  useEffect(()=>{navigate(to,{state,replace});},[to]);
  return null;
}
export function Outlet() {return useContext(Branch)?.outlet||null;}
export function Route() {return null;}
function resolve(children,segments,position=0,params={}) {
  let fallback;
  for(const route of Children.toArray(children)) {
    const {path,index,element,children:nested}=route.props;
    if(path==='*'){
      fallback??={nodes:[element],params,score:-1};
      continue;
    }
    const parts=path?.split('/').filter(Boolean)||[];
    const values={...params};
    if(parts.some((part,i)=>{
      const value=segments[position+i];
      if(!value)return true;
      if(part.startsWith(':')){try{values[part.slice(1)]=decodeURIComponent(value);}catch{return true;}return false;}
      return value!==part;
    }))continue;
    const next=position+parts.length;
    const child=nested?resolve(nested,segments,next,values):null;
    const score=parts.reduce((total,part)=>total+(part.startsWith(':')?2:3),0)+(index?1:0);
    const candidate=child?{nodes:[element,...child.nodes],params:child.params,score:score+child.score}:(!nested&&next===segments.length?{nodes:[element],params:values,score}:null);
    if(candidate&&(!fallback||candidate.score>fallback.score))fallback=candidate;
  }
  return fallback;
}
export function Routes({children}) {
  const {pathname}=useLocation();
  const result=resolve(children,pathname.split('/').filter(Boolean));
  return result?.nodes.reduceRight((outlet,element)=><Branch.Provider value={{params:result.params,outlet}}>{element||outlet}</Branch.Provider>,null)||null;
}

