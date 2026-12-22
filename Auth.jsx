import {motion,AnimatePresence,useReducedMotion} from 'framer-motion';
import {AnimatedRiderScene} from '../../components/auth/AnimatedRiderScene';
import {loginReveal} from '../../animations/loginAnimations';
import {roleHome} from '../../constants/roles';
import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ArrowLeft,ArrowRight,Eye,EyeOff,LoaderCircle,Mail,LockKeyhole,Users,User,Bike} from 'lucide-react';
import {Brand,Field,heroPhoto,Modal,Photo} from '../../components/common/UI';
import {useStore} from '../../context/Store';
import {formValues} from '../../utils/format';
const roleIcons={Admin:User,Customer:Users,Rider:Bike};
const credentials={Admin:['admin@foodieexpress.com','admin123'],Customer:['customer@foodieexpress.com','customer123'],Rider:['rider@foodieexpress.com','rider123']};

export function Auth({registration=false}) {
  const {login,register,notify}=useStore();
  const navigate=useNavigate();
  const location=useLocation();
  const [visible,setVisible]=useState(false);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState('');
  const [dialog,setDialog]=useState('');
  const [busy,setBusy]=useState(false);
  const [demoRole,setDemoRole]=useState('');
  const loadingTimer=useRef(null);
  const reduced=useReducedMotion();
  useEffect(()=>()=>clearTimeout(loadingTimer.current),[]);
  const reveal=delay=>registration||reduced?{}:loginReveal(delay);
  function finishLogin(values) {
    const role=login(values.email,values.password,!!values.remember);
    setBusy(false);
    if(!role)return setError('Enter a valid demo email and password.');
    navigate(role==='customer'&&location.state?.from==='/checkout'?'/checkout':roleHome[role],{replace:true});
  }
  function submit(event) {
    event.preventDefault();
    const values=formValues(event);
    setError('');
    if(registration) {
      if(!values.name.trim())return setError('Enter your full name.');
      if(values.password!==values.confirm)return setError('Passwords must match.');
      if(!register(values))return;
    }
    if(registration)return finishLogin(values);
    if(busy)return;
    setBusy(true);
    loadingTimer.current=setTimeout(()=>finishLogin(values),reduced?0:350);
  }
  return <main className="auth-layout">{registration?<aside className="auth-visual"><Photo src={heroPhoto} alt="Fresh cheeseburger" eager/><div className="auth-caption"><Brand/><h2>Your favorites.<br/>At your doorstep.</h2><p>Order burgers, pizza, rice meals and more from Foodie Express.</p></div></aside>:<AnimatedRiderScene/>}
    <section className={registration?"auth-panel":"auth-panel auth-login-panel"}><motion.div className="auth-form" {...reveal(.03)}>{registration&&<Link to="/" className="text-link"><ArrowLeft size={17}/> Back to home</Link>}
      <h1>{registration?'Create an account':'Welcome back'}</h1><p>{registration?'Set up your customer account to start ordering.':'Log in to place orders or manage your Foodie Express account.'}</p>
      <form className="stack" onSubmit={submit}>
      {registration&&<Field label="Full name" name="name" autoComplete="name" required maxLength={80}/>}
      <motion.div {...reveal(.11)}><Field label={registration?"Email address":<span className="login-field-label"><Mail size={16}/> Email Address</span>} name="email" type="email" autoComplete="email" required value={email} onChange={e=>{setEmail(e.target.value);setDemoRole('');}}/></motion.div>
      {registration&&<Field label="Phone number" name="phone" type="tel" autoComplete="tel" required pattern="[+0-9 ]{7,20}"/>}
      <motion.div {...reveal(.18)}><Field label={registration?"Password":<span className="login-field-label"><LockKeyhole size={16}/> Password</span>}><div className="password"><input name="password" type={visible?'text':'password'} value={password} onChange={e=>{setPassword(e.target.value);setDemoRole('');}} autoComplete={registration?'new-password':'current-password'} required minLength={registration?6:1}/><button type="button" className="icon-btn" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}><AnimatePresence mode="wait" initial={false}><motion.span key={visible} className="login-eye" initial={{opacity:0,scale:.8}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:.12}}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</motion.span></AnimatePresence></button></div></Field></motion.div>
      {registration?<><Field label="Confirm password" name="confirm" type={visible?'text':'password'} autoComplete="new-password" required/><div className="line"><label className="check"><input name="terms" type="checkbox" required/> I agree to the terms and conditions</label><button type="button" className="text-link" onClick={()=>setDialog('terms')}>Read terms</button></div></>:
      <div className="line"><label className="check"><input name="remember" type="checkbox"/> Remember me</label><button type="button" className="text-link" onClick={()=>setDialog('forgot')}>Forgot password?</button></div>}
      {error&&<p className="form-error" role="alert">{error}</p>}
      <motion.button {...reveal(.25)} className="btn primary full" disabled={busy} aria-busy={busy}>{registration?'Create Account':busy?'Logging in...':'Login'}{!registration&&(busy?<LoaderCircle size={18} className="login-spinner" aria-hidden="true"/>:<ArrowRight size={18} aria-hidden="true"/>)}</motion.button></form>
      <p>{registration?'Already have an account?':'New to Foodie Express?'} <Link className="text-link" state={location.state} to={registration?'/login':'/register'}>{registration?'Login':'Create Account'}</Link></p>
      {!registration&&<><div className="login-demo-divider">Or try a demo account</div><div className="demo-box"><div className="login-demo-heading"><Users size={25}/><div><b>Demo Accounts</b><p>Choose a role to log in with demo credentials.</p></div></div><div className="actions">{Object.entries(credentials).map(([name,[mail,pass]])=>{const Icon=roleIcons[name];return <button className="btn secondary small" key={name} aria-pressed={demoRole===name} disabled={busy} onClick={()=>{setDemoRole(name);setEmail(mail);setPassword(pass);setError('');}}><Icon size={16} aria-hidden="true"/>{name} Demo</button>;})}</div></div></>}
    </motion.div></section>
    {dialog==='forgot'&&<Modal title="Forgot password?" onClose={()=>setDialog('')}><p>For this demo, use a demo account below or change your password from your profile while signed in.</p><form className="stack" onSubmit={e=>{e.preventDefault();notify('Reset request simulated. You can use any demo account to sign in.');setDialog('');}}><Field label="Email address" name="email" type="email" required defaultValue={email}/><button className="btn primary">Simulate reset request</button></form></Modal>}
    {dialog==='terms'&&<Modal title="Demo terms" onClose={()=>setDialog('')}><p>Foodie Express is an ordering prototype. Orders, payments and account details are stored in your browser for demonstration. Use sample information when signing up or placing orders.</p><button className="btn primary" onClick={()=>setDialog('')}>Done</button></Modal>}
  </main>;
}
