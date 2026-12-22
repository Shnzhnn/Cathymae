import {Navigate,Outlet,useLocation} from 'react-router-dom';
import {useStore} from '../context/Store';
import {roleHome} from '../constants/roles';

export function ProtectedRoute({role}) {
  const {user}=useStore();
  const location=useLocation();
  if(!user)return <Navigate to="/login" state={{from:location.pathname}} replace/>;
  return user.role===role?<Outlet/>:<Navigate to={roleHome[user.role]||'/login'} replace/>;
}
