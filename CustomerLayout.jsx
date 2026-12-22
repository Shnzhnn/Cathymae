import {Link,Outlet,useLocation} from 'react-router-dom';
import {Clock,Facebook,Instagram,Mail,Phone} from 'lucide-react';
import {useStore} from '../context/Store';
import {Brand,PageMotion} from '../components/common/UI';
import {Navbar,routes} from '../components/landing/Navbar';

export function CustomerLayout() {
  const {data}=useStore();
  const location=useLocation();
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Navbar/>
    <main id="main-content">
      {location.pathname==='/'?<Outlet/>:<PageMotion route={location.pathname}><Outlet/></PageMotion>}
    </main>
    <Footer settings={data.settings}/>
  </>;
}
export function Footer({ settings }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <Brand />
          <p>Freshly prepared favorites, delivered straight to your door.</p>
          <div className="actions">
            <a
              className="icon-btn"
              href="https://www.facebook.com/"
              aria-label="Facebook"
              target="_blank"
              rel="noreferrer"
            >
              <Facebook size={17} />
            </a>
            <a
              className="icon-btn"
              href="https://www.instagram.com/"
              aria-label="Instagram"
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={17} />
            </a>
          </div>
        </div>
        <div>
          <h3>Explore</h3>
          {routes.map(([label, path]) => (
            <Link key={path} to={path}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h3>Contact</h3>
          <a href={"mailto:" + settings.email}>
            <Mail size={15} />
            {settings.email}
          </a>
          <a href={"tel:" + settings.phone.replaceAll(" ", "")}>
            <Phone size={15} />
            {settings.phone}
          </a>
          <p>{settings.address}</p>
        </div>
        <div>
          <h3>Opening hours</h3>
          <p>
            <Clock size={15} /> Daily, {settings.opening}–{settings.closing}
          </p>
        </div>
      </div>
      <div className="wrap footer-bottom">
        © {new Date().getFullYear()} {settings.name}. All rights reserved.
      </div>
    </footer>
  );
}
