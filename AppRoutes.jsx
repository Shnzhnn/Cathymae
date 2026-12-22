import {CustomerHome} from '../pages/customer/CustomerHome';
import {Link,Route,Routes} from 'react-router-dom';
import {Empty} from '../components/common/UI';
import {ProtectedRoute} from './ProtectedRoute';
import {RiderLayout} from '../layouts/RiderLayout';
import {RiderDashboard} from '../pages/rider/RiderDashboard';
import {AssignedDeliveriesPage} from '../pages/rider/AssignedDeliveriesPage';
import {ActiveDeliveryPage} from '../pages/rider/ActiveDeliveryPage';
import {DeliveryHistoryPage} from '../pages/rider/DeliveryHistoryPage';
import {EarningsPage} from '../pages/rider/EarningsPage';
import {RiderProfilePage} from '../pages/rider/RiderProfilePage';
import {RidersPage} from '../pages/admin/RidersPage';
import {DeliveriesPage} from '../pages/admin/DeliveriesPage';
import {CustomerLayout} from '../layouts/CustomerLayout';
import {AdminLayout} from '../layouts/AdminLayout';
import {Auth} from '../pages/auth/Auth';
import {About,Contact,Landing} from '../pages/customer/Landing';
import {MenuPage} from '../pages/customer/Menu';
import {Cart} from '../pages/customer/Cart';
import {Checkout,OrderSuccess} from '../pages/customer/Checkout';
import {Orders,Tracking} from '../pages/customer/Orders';
import {Profile} from '../pages/customer/Profile';
import {Dashboard} from '../pages/admin/Dashboard';
import {AdminOrders} from '../pages/admin/Orders';
import {Catalog} from '../pages/admin/Catalog';
import {Customers} from '../pages/admin/Customers';
import {Reports} from '../pages/admin/Reports';
import {SettingsPage} from '../pages/admin/Settings';
function NotFound() {
  return <div className="wrap page"><Empty title="Page not found"><Link className="btn primary" to="/">Back to Home</Link></Empty></div>;
}
export function AppRoutes() {
  return <Routes>
    <Route path="/login" element={<Auth key="login"/>}/>
    <Route path="/register" element={<Auth key="register" registration/>}/>
    <Route element={<CustomerLayout/>}>
      <Route index element={<Landing/>}/>
      <Route path="menu" element={<MenuPage/>}/>
      <Route path="cart" element={<Cart/>}/>
      <Route path="about" element={<About/>}/>
      <Route path="contact" element={<Contact/>}/>
      <Route element={<ProtectedRoute role="customer"/>}>
        <Route path="home" element={<CustomerHome/>}/>
        <Route path="customer/home" element={<CustomerHome/>}/>
        <Route path="checkout" element={<Checkout/>}/>
        <Route path="success/:id" element={<OrderSuccess/>}/>
        <Route path="orders" element={<Orders/>}/>
        <Route path="orders/:id" element={<Tracking/>}/>
        <Route path="profile" element={<Profile/>}/>
      </Route>
      <Route path="*" element={<NotFound/>}/>
    </Route>
    <Route element={<ProtectedRoute role="admin"/>}><Route path="admin" element={<AdminLayout/>}>
      <Route index element={<Dashboard/>}/>
      <Route path="dashboard" element={<Dashboard/>}/>
      <Route path="riders" element={<RidersPage/>}/>
      <Route path="deliveries" element={<DeliveriesPage/>}/>
      <Route path="orders" element={<AdminOrders/>}/>
      <Route path="foods" element={<Catalog key="food"/>}/>
      <Route path="categories" element={<Catalog key="categories" category/>}/>
      <Route path="customers" element={<Customers/>}/>
      <Route path="reports" element={<Reports/>}/>
      <Route path="settings" element={<SettingsPage/>}/>
    </Route></Route>
    <Route element={<ProtectedRoute role="rider"/>}><Route path="rider" element={<RiderLayout/>}>
      <Route index element={<RiderDashboard/>}/>
      <Route path="dashboard" element={<RiderDashboard/>}/>
      <Route path="assignments" element={<AssignedDeliveriesPage/>}/>
      <Route path="active-delivery" element={<ActiveDeliveryPage/>}/>
      <Route path="history" element={<DeliveryHistoryPage/>}/>
      <Route path="earnings" element={<EarningsPage/>}/>
      <Route path="profile" element={<RiderProfilePage/>}/>
    </Route></Route>
  </Routes>;
}
